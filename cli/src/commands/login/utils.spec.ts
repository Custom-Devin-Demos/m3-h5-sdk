import fs from 'fs-extra';
import os from 'os';
import path from 'path';
import { urlJoin, readIonApiConfig, writeTokenToFile, writeCookiesToFile } from './utils.js';
import { RawIonApiConfig } from './models.js';

describe('urlJoin', () => {
   it('should join simple segments', () => {
      expect(urlJoin('https://api.example.com', 'v1', 'users')).toBe('https://api.example.com/v1/users');
   });

   it('should strip trailing slashes from segments', () => {
      expect(urlJoin('https://api.example.com/', '/v1/', '/users/')).toBe('https://api.example.com/v1/users');
   });

   it('should handle single segment', () => {
      expect(urlJoin('https://api.example.com')).toBe('https://api.example.com');
   });

   it('should handle empty segments', () => {
      expect(urlJoin('', 'foo', '')).toBe('/foo/');
   });
});

describe('readIonApiConfig', () => {
   let tmpDir: string;

   beforeEach(() => {
      tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'odin-login-test-'));
   });

   afterEach(() => {
      fs.removeSync(tmpDir);
   });

   it('should read and parse ION API config file', () => {
      const rawConfig: RawIonApiConfig = {
         ti: 'test-tenant',
         cn: 'test-app',
         dt: 'test',
         ci: 'client-id-123',
         cs: 'client-secret-456',
         iu: 'https://ionapi.example.com',
         pu: 'https://auth.example.com',
         oa: '/authorize',
         ot: '/token',
         or: '/revoke',
         ru: 'https://localhost/callback',
         ev: '1',
         v: '1.0',
      };
      const configPath = path.join(tmpDir, 'ionapi.json');
      fs.writeJsonSync(configPath, rawConfig);

      const config = readIonApiConfig(configPath);
      expect(config.tenant).toBe('test-tenant');
      expect(config.clientId).toBe('client-id-123');
      expect(config.redirectUri).toBe('https://localhost/callback');
      expect(config.ionApiUrl).toContain('ionapi.example.com');
      expect(config.ionApiUrl).toContain('test-tenant');
   });

   it('should throw when config file does not exist', () => {
      expect(() => readIonApiConfig('/nonexistent/path.json')).toThrow();
   });
});

describe('writeTokenToFile', () => {
   it('should write token to temp file', () => {
      const token = { access_token: 'abc123', token_type: 'Bearer', expires_in: '3600' };
      writeTokenToFile(token);
      const filePath = path.resolve(os.tmpdir(), 'authorizationheader.json');
      expect(fs.existsSync(filePath)).toBe(true);
      const content = fs.readJsonSync(filePath);
      expect(content.authorizationHeader).toBe('Bearer abc123');
   });
});

describe('writeCookiesToFile', () => {
   it('should write cookies to temp file', () => {
      const cookies = [
         { name: 'JSESSIONID', value: 'abc123' },
         { name: 'other', value: 'xyz' },
      ] as any[];
      writeCookiesToFile(cookies);
      const filePath = path.resolve(os.tmpdir(), 'cookieheader.json');
      expect(fs.existsSync(filePath)).toBe(true);
      const content = fs.readFileSync(filePath, 'utf-8');
      expect(content).toContain('JSESSIONID=abc123;');
      expect(content).toContain('other=xyz;');
   });
});
