import fs from 'fs-extra';
import path from 'path';
import os from 'os';
import { readConfig, writeConfig, isAngularProject, removeSurroundingSlash, isValidProxyUrl } from './utils.js';

describe('removeSurroundingSlash', () => {
   it('should remove leading slash', () => {
      expect(removeSurroundingSlash('/foo')).toBe('foo');
   });

   it('should remove trailing slash', () => {
      expect(removeSurroundingSlash('foo/')).toBe('foo');
   });

   it('should remove both slashes', () => {
      expect(removeSurroundingSlash('/foo/')).toBe('foo');
   });

   it('should not remove internal slashes', () => {
      expect(removeSurroundingSlash('/foo/bar/')).toBe('foo/bar');
   });

   it('should handle empty string', () => {
      expect(removeSurroundingSlash('')).toBe('');
   });

   it('should handle string without slashes', () => {
      expect(removeSurroundingSlash('foo')).toBe('foo');
   });
});

describe('isValidProxyUrl', () => {
   it('should return true for valid http URL', () => {
      expect(isValidProxyUrl('http://localhost:8080')).toBe(true);
   });

   it('should return true for valid https URL', () => {
      expect(isValidProxyUrl('https://example.com/api')).toBe(true);
   });

   it('should return false for ftp URL', () => {
      expect(isValidProxyUrl('ftp://example.com')).toBe(false);
   });

   it('should return false for invalid URL', () => {
      expect(isValidProxyUrl('not-a-url')).toBe(false);
   });

   it('should return false for empty string', () => {
      expect(isValidProxyUrl('')).toBe(false);
   });
});

describe('readConfig / writeConfig', () => {
   let tmpDir: string;

   beforeEach(() => {
      tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'odin-test-'));
   });

   afterEach(() => {
      fs.removeSync(tmpDir);
   });

   it('should write and read config', () => {
      const config = { projectName: 'test-project', m3Url: 'https://m3.example.com' };
      writeConfig(config, tmpDir);
      const result = readConfig(tmpDir);
      expect(result.projectName).toBe('test-project');
      expect(result.m3Url).toBe('https://m3.example.com');
   });

   it('should throw when config file does not exist', () => {
      expect(() => readConfig(tmpDir)).toThrow();
   });
});

describe('isAngularProject', () => {
   let tmpDir: string;

   beforeEach(() => {
      tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'odin-test-'));
   });

   afterEach(() => {
      fs.removeSync(tmpDir);
   });

   it('should return false when no angular.json exists', () => {
      expect(isAngularProject(tmpDir)).toBe(false);
   });

   it('should return true when angular.json exists', () => {
      fs.writeFileSync(path.join(tmpDir, 'angular.json'), '{}');
      expect(isAngularProject(tmpDir)).toBe(true);
   });

   it('should find angular.json in parent directory', () => {
      const subDir = path.join(tmpDir, 'sub');
      fs.mkdirSync(subDir);
      fs.writeFileSync(path.join(tmpDir, 'angular.json'), '{}');
      expect(isAngularProject(subDir)).toBe(true);
   });
});
