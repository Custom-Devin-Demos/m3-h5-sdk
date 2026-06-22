import { of, throwError } from 'rxjs';
import { IMIMetadataInfo, IMIMetadataMap, IMIResponse, MIDataType } from './base';
import { MIMetadataInfo, MIRecord, MIResponse, MIServiceCore, MIUtil } from './runtime';
import { IMIRequest } from './types';
import { IHttpRequest, IHttpResponse, IHttpService } from '../types';
import { CoreUtil } from '../util';
import { Observable } from 'rxjs';

// ─── MIRecord ───────────────────────────────────────────────────────────────

describe('MIRecord', () => {
   it('should create empty record', () => {
      const record = new MIRecord();
      expect(record).toBeTruthy();
      expect(record.metadata).toBeNull();
   });

   it('should create record with initial values', () => {
      const values = { CONO: '100', DIVI: '200', NAME: 'Test' };
      const record = new MIRecord(values);
      expect(record['CONO']).toBe('100');
      expect(record['DIVI']).toBe('200');
      expect(record['NAME']).toBe('Test');
   });

   it('should set number string from numeric value', () => {
      const record = new MIRecord();
      record.setNumberString('ORQA', 123.45);
      expect(record['ORQA']).toBe('123.45');
   });

   it('should set number string with zero', () => {
      const record = new MIRecord();
      record.setNumberString('QTY', 0);
      expect(record['QTY']).toBe('0');
   });

   it('should set number as string directly', () => {
      const record = new MIRecord();
      record.setNumber('ORQA', '99.5');
      expect(record['ORQA']).toBe('99.5');
   });

   it('should set date string via MIUtil formatting', () => {
      const record = new MIRecord();
      const date = new Date(2023, 5, 15); // June 15, 2023
      record.setDateString('ORDT', date);
      expect(record['ORDT']).toBe('20230615');
   });

   it('should set date as Date object', () => {
      const record = new MIRecord();
      const date = new Date(2023, 0, 1);
      record.setDate('ORDT', date);
      expect(record['ORDT']).toEqual(date);
   });

   it('should set string value', () => {
      const record = new MIRecord();
      record.setString('USID', 'MVXSECOFR');
      expect(record['USID']).toBe('MVXSECOFR');
   });

   it('should set metadata property', () => {
      const record = new MIRecord();
      const metadata: IMIMetadataMap = {
         ITNO: { name: 'ITNO', type: MIDataType.String, length: 15, description: 'Item number' } as IMIMetadataInfo,
      };
      record.metadata = metadata;
      expect(record.metadata).toBe(metadata);
   });
});

// ─── MIResponse ─────────────────────────────────────────────────────────────

describe('MIResponse', () => {
   it('should have no error by default', () => {
      const response = new MIResponse();
      expect(response.hasError()).toBe(false);
   });

   it('should detect error from errorMessage', () => {
      const response = new MIResponse();
      response.errorMessage = 'Something went wrong';
      expect(response.hasError()).toBe(true);
   });

   it('should detect error from errorCode', () => {
      const response = new MIResponse();
      response.errorCode = 'WMI0102';
      expect(response.hasError()).toBe(true);
   });

   it('should detect error from error object', () => {
      const response = new MIResponse();
      response.error = { detail: 'fail' };
      expect(response.hasError()).toBe(true);
   });

   it('should not detect error for empty strings', () => {
      const response = new MIResponse();
      response.errorMessage = '';
      response.errorCode = '';
      expect(response.hasError()).toBe(false);
   });

   it('should have null defaults', () => {
      const response = new MIResponse();
      expect(response.program).toBeNull();
      expect(response.transaction).toBeNull();
      expect(response.item).toBeUndefined();
      expect(response.items).toBeUndefined();
   });
});

// ─── MIUtil ─────────────────────────────────────────────────────────────────

describe('MIUtil', () => {
   describe('isDate', () => {
      it('should return true for valid Date', () => {
         expect(MIUtil.isDate(new Date(2023, 0, 1))).toBe(true);
      });

      it('should return false for invalid Date', () => {
         expect(MIUtil.isDate(new Date('invalid'))).toBe(false);
      });

      it('should return false for string', () => {
         expect(MIUtil.isDate('2023-01-01')).toBe(false);
      });

      it('should return false for number', () => {
         expect(MIUtil.isDate(12345)).toBe(false);
      });

      it('should return false for null', () => {
         expect(MIUtil.isDate(null)).toBe(false);
      });

      it('should return false for undefined', () => {
         expect(MIUtil.isDate(undefined)).toBe(false);
      });
   });

   describe('toMIFormat', () => {
      it('should return empty string for null', () => {
         expect(MIUtil.toMIFormat(null)).toBe('');
      });

      it('should return empty string for undefined', () => {
         expect(MIUtil.toMIFormat(undefined)).toBe('');
      });

      it('should format Date to yyyyMMdd', () => {
         expect(MIUtil.toMIFormat(new Date(2023, 2, 6))).toBe('20230306');
      });

      it('should format number using toString', () => {
         expect(MIUtil.toMIFormat(12.3)).toBe('12.3');
      });

      it('should return string as-is', () => {
         expect(MIUtil.toMIFormat('hello')).toBe('hello');
      });
   });

   describe('getDateFormatted', () => {
      it('should format date with single-digit month and day', () => {
         const date = new Date(2023, 0, 5); // Jan 5
         expect(MIUtil.getDateFormatted(date)).toBe('20230105');
      });

      it('should format date with double-digit month and day', () => {
         const date = new Date(2023, 11, 25); // Dec 25
         expect(MIUtil.getDateFormatted(date)).toBe('20231225');
      });

      it('should format date correctly for Oct 16', () => {
         const date = new Date(2022, 9, 16);
         expect(MIUtil.getDateFormatted(date)).toBe('20221016');
      });
   });

   describe('getDate', () => {
      it('should parse yyyyMMdd string to Date', () => {
         const date = MIUtil.getDate('20230615');
         expect(date.getFullYear()).toBe(2023);
         expect(date.getMonth()).toBe(5); // 0-based
         expect(date.getDate()).toBe(15);
      });

      it('should parse January 1st', () => {
         const date = MIUtil.getDate('20230101');
         expect(date.getFullYear()).toBe(2023);
         expect(date.getMonth()).toBe(0);
         expect(date.getDate()).toBe(1);
      });

      it('should parse December 31st', () => {
         const date = MIUtil.getDate('20231231');
         expect(date.getFullYear()).toBe(2023);
         expect(date.getMonth()).toBe(11);
         expect(date.getDate()).toBe(31);
      });
   });

   describe('createUpdateRecord', () => {
      it('should include mandatory fields even if unchanged', () => {
         const original = new MIRecord({ CONO: '100', DIVI: '200', CUNO: 'foo' });
         const newValues = { CONO: '100', DIVI: '200', CUNO: 'foo' };
         const result = MIUtil.createUpdateRecord(original, newValues, ['CUNO'], ['CONO', 'DIVI']);
         expect(result['CONO']).toBe('100');
         expect(result['DIVI']).toBe('200');
         expect(result['CUNO']).toBeUndefined(); // unchanged, not mandatory
      });

      it('should include changed fields', () => {
         const original = new MIRecord({ CONO: '100', CUNO: 'foo', SUNO: 'bar' });
         const newValues = { CUNO: 'baz', SUNO: 'bar' };
         const result = MIUtil.createUpdateRecord(original, newValues, ['CUNO', 'SUNO'], ['CONO']);
         expect(result['CUNO']).toBe('baz');
         expect(result['SUNO']).toBeUndefined(); // unchanged
      });

      it('should use original value for mandatory field when new value is missing', () => {
         const original = new MIRecord({ CONO: '100', DIVI: '200' });
         const newValues = {};
         const result = MIUtil.createUpdateRecord(original, newValues, [], ['CONO', 'DIVI']);
         expect(result['CONO']).toBe('100');
         expect(result['DIVI']).toBe('200');
      });

      it('should handle null mandatory fields array', () => {
         const original = new MIRecord({ CUNO: 'foo' });
         const newValues = { CUNO: 'bar' };
         const result = MIUtil.createUpdateRecord(original, newValues, ['CUNO'], null);
         expect(result['CUNO']).toBe('bar');
      });

      it('should handle empty mandatory fields array', () => {
         const original = new MIRecord({ CUNO: 'foo' });
         const newValues = { CUNO: 'bar' };
         const result = MIUtil.createUpdateRecord(original, newValues, ['CUNO'], []);
         expect(result['CUNO']).toBe('bar');
      });
   });

   describe('metadataToArray', () => {
      it('should return empty array for empty map', () => {
         expect(MIUtil.metadataToArray({})).toEqual([]);
      });

      it('should convert map to array', () => {
         const info: IMIMetadataInfo = { name: 'ITNO', type: MIDataType.String, length: 15, description: 'Item' } as IMIMetadataInfo;
         const map: IMIMetadataMap = { ITNO: info };
         const arr = MIUtil.metadataToArray(map);
         expect(arr.length).toBe(1);
         expect(arr[0]).toBe(info);
      });

      it('should convert map with multiple entries', () => {
         const map: IMIMetadataMap = {
            ITNO: { name: 'ITNO', type: MIDataType.String, length: 15, description: 'Item' } as IMIMetadataInfo,
            CONO: { name: 'CONO', type: MIDataType.Numeric, length: 3, description: 'Company' } as IMIMetadataInfo,
         };
         expect(MIUtil.metadataToArray(map).length).toBe(2);
      });
   });
});

// ─── MIMetadataInfo ─────────────────────────────────────────────────────────

describe('MIMetadataInfo', () => {
   it('should create String type from "A"', () => {
      const info = new MIMetadataInfo('ITNO', 15, 'A', 'Item number');
      expect(info.name).toBe('ITNO');
      expect(info.length).toBe(15);
      expect(info.description).toBe('Item number');
      expect(info.type).toBe(MIDataType.String);
      expect(info.isString()).toBe(true);
      expect(info.isNumeric()).toBe(false);
      expect(info.isDate()).toBe(false);
   });

   it('should create Numeric type from "N"', () => {
      const info = new MIMetadataInfo('ORQA', 17, 'N', 'Order qty');
      expect(info.type).toBe(MIDataType.Numeric);
      expect(info.isNumeric()).toBe(true);
      expect(info.isString()).toBe(false);
      expect(info.isDate()).toBe(false);
   });

   it('should create Date type from "D"', () => {
      const info = new MIMetadataInfo('ORDT', 8, 'D', 'Order date');
      expect(info.type).toBe(MIDataType.Date);
      expect(info.isDate()).toBe(true);
      expect(info.isString()).toBe(false);
      expect(info.isNumeric()).toBe(false);
   });

   it('should leave type undefined for unknown type string', () => {
      const info = new MIMetadataInfo('UNKN', 10, 'X', 'Unknown');
      expect(info.type).toBeUndefined();
      expect(info.isString()).toBe(false);
      expect(info.isNumeric()).toBe(false);
      expect(info.isDate()).toBe(false);
   });
});

// ─── MIServiceCore ──────────────────────────────────────────────────────────

describe('MIServiceCore', () => {

   describe('getDefaultBaseUrl', () => {
      it('should return v2 URL by default', () => {
         const service = new MIServiceCore();
         expect(service.getDefaultBaseUrl()).toBe('/m3api-rest/v2/execute');
      });

      it('should return v2 URL when version is 2', () => {
         const service = new MIServiceCore();
         expect(service.getDefaultBaseUrl(2)).toBe('/m3api-rest/v2/execute');
      });

      it('should return v1 URL when version is 1', () => {
         const service = new MIServiceCore();
         expect(service.getDefaultBaseUrl(1)).toBe('/m3api-rest/execute');
      });
   });

   describe('getCsrfUrl', () => {
      it('should combine base URL with csrf path', () => {
         const service = new MIServiceCore();
         expect(service.getCsrfUrl('/api')).toBe('/api/m3api-rest/csrf');
      });

      it('should handle empty base URL', () => {
         const service = new MIServiceCore();
         expect(service.getCsrfUrl('')).toBe('/m3api-rest/csrf');
      });
   });

   describe('createUrl', () => {
      let service: MIServiceCore;
      const randomVal = '999';

      beforeEach(() => {
         service = new MIServiceCore();
         spyOn(CoreUtil, 'random').and.returnValue(randomVal);
         spyOn(service as any, 'logInfo').and.callFake(() => {});
         spyOn(service as any, 'logDebug').and.callFake(() => {});
         spyOn(service as any, 'isDebug').and.returnValue(false);
      });

      it('should build basic URL with program and transaction', () => {
         const request: IMIRequest = { program: 'CRS610MI', transaction: 'LstByNumber' };
         const url = service.createUrl('/base', request);
         expect(url).toContain('/base/CRS610MI/LstByNumber');
      });

      it('should include metadata=true for v1 requests', () => {
         const request: IMIRequest = { program: 'P', transaction: 'T', version: 1 };
         const url = service.createUrl('/base', request);
         expect(url).toContain('metadata=true');
      });

      it('should include metadata=false for v2 requests by default', () => {
         const request: IMIRequest = { program: 'P', transaction: 'T', version: 2 };
         const url = service.createUrl('/base', request);
         expect(url).toContain('metadata=false');
      });

      it('should include metadata=true for v2 when includeMetadata is true', () => {
         const request: IMIRequest = { program: 'P', transaction: 'T', version: 2, includeMetadata: true };
         const url = service.createUrl('/base', request);
         expect(url).toContain('metadata=true');
      });

      it('should include default maxrecs=100', () => {
         const request: IMIRequest = { program: 'P', transaction: 'T' };
         const url = service.createUrl('/base', request);
         expect(url).toContain('maxrecs=100');
      });

      it('should use custom maxReturnedRecords', () => {
         const request: IMIRequest = { program: 'P', transaction: 'T', maxReturnedRecords: 5 };
         const url = service.createUrl('/base', request);
         expect(url).toContain('maxrecs=5');
      });

      it('should include excludempty=false by default', () => {
         const request: IMIRequest = { program: 'P', transaction: 'T' };
         const url = service.createUrl('/base', request);
         expect(url).toContain('excludempty=false');
      });

      it('should include excludempty=true when set', () => {
         const request: IMIRequest = { program: 'P', transaction: 'T', excludeEmptyValues: true };
         const url = service.createUrl('/base', request);
         expect(url).toContain('excludempty=true');
      });

      it('should include company and division', () => {
         const request: IMIRequest = { program: 'P', transaction: 'T', company: '100', division: '200' };
         const url = service.createUrl('/base', request);
         expect(url).toContain('cono=100');
         expect(url).toContain('divi=200');
      });

      it('should include company with empty division', () => {
         const request: IMIRequest = { program: 'P', transaction: 'T', company: '100', division: '' };
         const url = service.createUrl('/base', request);
         expect(url).toContain('cono=100');
         expect(url).toContain('divi=');
      });

      it('should use currentCompany when request has no company', () => {
         service.updateUserContext('100', '200');
         const request: IMIRequest = { program: 'P', transaction: 'T' };
         const url = service.createUrl('/base', request);
         expect(url).toContain('cono=100');
      });

      it('should include outputFields as returncols', () => {
         const request: IMIRequest = { program: 'P', transaction: 'T', outputFields: ['CONO', 'DIVI', 'USID'] };
         const url = service.createUrl('/base', request);
         expect(url).toContain('returncols=CONO,DIVI,USID');
      });

      it('should include record parameters as query params', () => {
         const request: IMIRequest = { program: 'P', transaction: 'T', record: { USID: 'TEST', STAT: '20' } };
         const url = service.createUrl('/base', request);
         expect(url).toContain('USID=TEST');
         expect(url).toContain('STAT=20');
      });

      it('should encode record parameter values', () => {
         const request: IMIRequest = { program: 'P', transaction: 'T', record: { NAME: 'hello world' } };
         const url = service.createUrl('/base', request);
         expect(url).toContain('NAME=hello%20world');
      });

      it('should skip null record values', () => {
         const request: IMIRequest = { program: 'P', transaction: 'T', record: { A: 'val', B: null } };
         const url = service.createUrl('/base', request);
         expect(url).toContain('A=val');
         expect(url).not.toContain('B=');
      });

      it('should always include _rid parameter', () => {
         const request: IMIRequest = { program: 'P', transaction: 'T' };
         const url = service.createUrl('/base', request);
         expect(url).toContain('_rid=' + randomVal);
      });
   });

   describe('parseResponse', () => {
      let service: MIServiceCore;

      beforeEach(() => {
         service = new MIServiceCore();
      });

      it('should parse empty V1 response', () => {
         const request: IMIRequest = { program: 'CRS610MI', transaction: 'GetBasicData', tag: 'test' };
         const content = {};
         const response = service.parseResponse(request, content);
         expect(response.tag).toBe('test');
         expect(response.program).toBe('CRS610MI');
         expect(response.transaction).toBe('GetBasicData');
         expect(response.items).toEqual([]);
         expect(response.hasError()).toBe(false);
      });

      it('should parse V1 response with records', () => {
         const request: IMIRequest = { program: 'MNS150MI', transaction: 'GetUserData' };
         const content = {
            MIRecord: [{
               NameValue: [
                  { Name: 'USID', Value: 'MVXSECOFR  ' },
                  { Name: 'CONO', Value: '100' },
               ],
            }],
         };
         const response = service.parseResponse(request, content);
         expect(response.items.length).toBe(1);
         expect(response.item['USID']).toBe('MVXSECOFR');
         expect(response.item['CONO']).toBe('100');
      });

      it('should parse V1 error response', () => {
         const request: IMIRequest = { program: 'P', transaction: 'T' };
         const content = {
            '@type': 'ServerError',
            '@code': 'WMI0102',
            '@field': 'CUNO',
            Message: 'WMI0102 CUNO Customer not found',
         };
         const response = service.parseResponse(request, content);
         expect(response.hasError()).toBe(true);
         expect(response.errorCode).toBe('WMI0102');
         expect(response.errorField).toBe('CUNO');
         expect(response.errorType).toBe('ServerError');
      });

      it('should parse V2 response with records', () => {
         const request: IMIRequest = { program: 'MNS150MI', transaction: 'GetUserData', version: 2 };
         const content = {
            results: [{
               records: [
                  { USID: 'MVXSECOFR  ', CONO: '100' },
               ],
            }],
         };
         const response = service.parseResponse(request, content);
         expect(response.items.length).toBe(1);
         expect(response.item['USID']).toBe('MVXSECOFR');
         expect(response.item['CONO']).toBe('100');
      });

      it('should parse V2 empty response', () => {
         const request: IMIRequest = { program: 'P', transaction: 'T', version: 2 };
         const content = { results: [{ records: [] }] };
         const response = service.parseResponse(request, content);
         expect(response.items).toEqual([]);
         expect(response.item).toBeUndefined();
      });

      it('should parse V2 error response', () => {
         const request: IMIRequest = { program: 'P', transaction: 'T', version: 2 };
         const content = {
            nrOfFailedTransactions: 1,
            results: [{
               errorCode: 'WMI0102',
               errorField: 'CUNO',
               errorType: 'ServerError',
               errorMessage: 'WMI0102 CUNO Customer not found',
               records: [],
            }],
         };
         const response = service.parseResponse(request, content);
         expect(response.hasError()).toBe(true);
         expect(response.errorCode).toBe('WMI0102');
         expect(response.errorField).toBe('CUNO');
      });

      it('should parse V2 wasTerminated response', () => {
         const request: IMIRequest = { program: 'P', transaction: 'T', version: 2 };
         const content = {
            wasTerminated: true,
            terminationErrorType: 'ServerError',
            terminationReason: 'Session terminated',
         };
         const response = service.parseResponse(request, content);
         expect(response.hasError()).toBe(true);
         expect(response.errorMessage).toBe('Session terminated');
      });

      it('should parse V1 response with includeMetadata', () => {
         const request: IMIRequest = { program: 'P', transaction: 'T', includeMetadata: true };
         const content = {
            Metadata: {
               Field: [
                  { '@name': 'ITNO', '@length': 15, '@type': 'A', '@description': 'Item number' },
                  { '@name': 'ORQA', '@length': 17, '@type': 'N', '@description': 'Order qty' },
               ],
            },
            MIRecord: [{
               NameValue: [
                  { Name: 'ITNO', Value: 'ITEM001' },
                  { Name: 'ORQA', Value: '10' },
               ],
            }],
         };
         const response = service.parseResponse(request, content);
         expect(response.metadata).toBeTruthy();
         expect(response.metadata['ITNO']).toBeTruthy();
         expect(response.metadata['ITNO'].name).toBe('ITNO');
         expect(response.items[0].metadata).toBe(response.metadata);
      });

      it('should parse V1 response with typedOutput', () => {
         const request: IMIRequest = { program: 'P', transaction: 'T', includeMetadata: true, typedOutput: true };
         const content = {
            Metadata: {
               Field: [
                  { '@name': 'ITNO', '@length': 15, '@type': 'A', '@description': 'Item' },
                  { '@name': 'ORQA', '@length': 17, '@type': 'N', '@description': 'Qty' },
                  { '@name': 'ORDT', '@length': 8, '@type': 'D', '@description': 'Date' },
               ],
            },
            MIRecord: [{
               NameValue: [
                  { Name: 'ITNO', Value: 'ITEM001' },
                  { Name: 'ORQA', Value: '10' },
                  { Name: 'ORDT', Value: '20230615' },
               ],
            }],
         };
         const response = service.parseResponse(request, content);
         expect(response.item['ITNO']).toBe('ITEM001');
         expect(response.item['ORQA']).toBe(10);
         expect(response.item['ORDT'] instanceof Date).toBe(true);
      });
   });

   describe('execute with mock HTTP', () => {
      it('should execute V2 request and parse response', (done) => {
         const mockHttp: IHttpService = {
            execute: jasmine.createSpy('execute').and.returnValue(of({
               status: 200,
               body: {
                  results: [{
                     records: [{ USID: 'TEST', CONO: '100' }],
                  }],
               },
            } as IHttpResponse)),
         };
         const service = new MIServiceCore(mockHttp);
         const request: IMIRequest = { program: 'MNS150MI', transaction: 'GetUserData', enableCsrf: false };

         service.execute(request).subscribe((response) => {
            expect(response.items.length).toBe(1);
            expect(response.item['USID']).toBe('TEST');
            done();
         });
      });

      it('should execute V1 request when version=1', (done) => {
         const mockHttp: IHttpService = {
            execute: jasmine.createSpy('execute').and.returnValue(of({
               status: 200,
               body: {
                  MIRecord: [{
                     NameValue: [
                        { Name: 'USID', Value: 'TEST' },
                     ],
                  }],
               },
            } as IHttpResponse)),
         };
         const service = new MIServiceCore(mockHttp);
         const request: IMIRequest = { program: 'MNS150MI', transaction: 'GetUserData', version: 1, enableCsrf: false };

         service.execute(request).subscribe((response) => {
            expect(response.items.length).toBe(1);
            expect(response.item['USID']).toBe('TEST');
            done();
         });
      });
   });
});
