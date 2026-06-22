import { Observable, of, throwError } from 'rxjs';
import { IMIResponse, IMIService } from '../mi/base';
import { IMIRequest } from '../mi/types';
import { HttpUtil } from '../util';
import { ApplicationServiceCore, Configuration, FormatUtil, UserContext, UserServiceCore } from './runtime';
import { IDateOptions, IUserContext } from './types';
import { Log } from '../log';

// ─── FormatUtil ─────────────────────────────────────────────────────────────

describe('FormatUtil', () => {
   let originalFirstActiveYear: number;
   let originalUserContext: IUserContext;

   beforeEach(() => {
      originalFirstActiveYear = Configuration['firstActiveYear'];
      originalUserContext = Configuration['userContext'];
   });

   afterEach(() => {
      Configuration['firstActiveYear'] = originalFirstActiveYear;
      Configuration['userContext'] = originalUserContext;
   });

   describe('formatDate', () => {
      it('should format date with yyMMdd format', () => {
         spyOn(Configuration, 'getDateFormat').and.returnValue('yyMMdd');
         const date = new Date(2023, 5, 15);
         expect(FormatUtil.formatDate(date)).toBe('230615');
      });

      it('should format date with yyyyMMdd format', () => {
         spyOn(Configuration, 'getDateFormat').and.returnValue('yyyyMMdd');
         const date = new Date(2023, 5, 15);
         expect(FormatUtil.formatDate(date)).toBe('20230615');
      });

      it('should format date with MMddyy format', () => {
         spyOn(Configuration, 'getDateFormat').and.returnValue('MMddyy');
         const date = new Date(2023, 0, 5);
         expect(FormatUtil.formatDate(date)).toBe('010523');
      });

      it('should format date with MMddyyyy format', () => {
         spyOn(Configuration, 'getDateFormat').and.returnValue('MMddyyyy');
         const date = new Date(2023, 0, 5);
         expect(FormatUtil.formatDate(date)).toBe('01052023');
      });

      it('should format date with ddMMyy format', () => {
         spyOn(Configuration, 'getDateFormat').and.returnValue('ddMMyy');
         const date = new Date(2023, 11, 25);
         expect(FormatUtil.formatDate(date)).toBe('251223');
      });

      it('should format date with ddMMyyyy format', () => {
         spyOn(Configuration, 'getDateFormat').and.returnValue('ddMMyyyy');
         const date = new Date(2023, 11, 25);
         expect(FormatUtil.formatDate(date)).toBe('25122023');
      });

      it('should use dateFormat from options when provided', () => {
         spyOn(Configuration, 'getDateFormat').and.returnValue('yyMMdd');
         const date = new Date(2023, 5, 15);
         const result = FormatUtil.formatDate(date, { dateFormat: 'yyyyMMdd' });
         expect(result).toBe('20230615');
      });

      it('should fall back to config format when options has no dateFormat', () => {
         spyOn(Configuration, 'getDateFormat').and.returnValue('yyMMdd');
         const date = new Date(2023, 5, 15);
         const result = FormatUtil.formatDate(date, {} as IDateOptions);
         expect(result).toBe('230615');
      });

      it('should pad single digit month and day with zero', () => {
         spyOn(Configuration, 'getDateFormat').and.returnValue('yyyyMMdd');
         const date = new Date(2023, 0, 1);
         expect(FormatUtil.formatDate(date)).toBe('20230101');
      });
   });

   describe('parseDate', () => {
      it('should parse yyMMdd string', () => {
         spyOn(Configuration, 'getDateFormat').and.returnValue('yyMMdd');
         const result = FormatUtil.parseDate('230615');
         expect(result.getMonth()).toBe(5);
         expect(result.getDate()).toBe(15);
      });

      it('should parse yyyyMMdd string', () => {
         spyOn(Configuration, 'getDateFormat').and.returnValue('yyyyMMdd');
         const result = FormatUtil.parseDate('20230615');
         expect(result.getFullYear()).toBe(2023);
         expect(result.getMonth()).toBe(5);
         expect(result.getDate()).toBe(15);
      });

      it('should parse MMddyy string', () => {
         spyOn(Configuration, 'getDateFormat').and.returnValue('MMddyy');
         const result = FormatUtil.parseDate('061523');
         expect(result.getMonth()).toBe(5);
         expect(result.getDate()).toBe(15);
      });

      it('should parse ddMMyy string', () => {
         spyOn(Configuration, 'getDateFormat').and.returnValue('ddMMyy');
         const result = FormatUtil.parseDate('150623');
         expect(result.getMonth()).toBe(5);
         expect(result.getDate()).toBe(15);
      });

      it('should parse ddMMyyyy string', () => {
         spyOn(Configuration, 'getDateFormat').and.returnValue('ddMMyyyy');
         const result = FormatUtil.parseDate('15062023');
         expect(result.getFullYear()).toBe(2023);
         expect(result.getMonth()).toBe(5);
         expect(result.getDate()).toBe(15);
      });

      it('should use dateFormat from options', () => {
         spyOn(Configuration, 'getDateFormat').and.returnValue('yyMMdd');
         const result = FormatUtil.parseDate('20230615', { dateFormat: 'yyyyMMdd' });
         expect(result.getFullYear()).toBe(2023);
      });

      it('should throw on invalid format/value length mismatch', () => {
         spyOn(Configuration, 'getDateFormat').and.returnValue('yyMMdd');
         expect(() => FormatUtil.parseDate('20230615')).toThrowError();
      });

      it('should throw on invalid length (not 6 or 8)', () => {
         expect(() => FormatUtil.parseDate('12345', { dateFormat: 'yyMdd' })).toThrowError();
      });

      it('should use calendar with short year and firstActiveYear > 1999', () => {
         Configuration.update({ firstActiveDate: new Date(2001, 0, 1) } as IUserContext);
         spyOn(Configuration, 'getDateFormat').and.returnValue('yyMMdd');
         const result = FormatUtil.parseDate('230615', { useCalendar: true });
         expect(result.getFullYear()).toBe(2023);
      });

      it('should use calendar with short year and firstActiveYear < 2000 (year >= firstActiveYear)', () => {
         Configuration.update({ firstActiveDate: new Date(1900, 0, 1) } as IUserContext);
         spyOn(Configuration, 'getDateFormat').and.returnValue('yyMMdd');
         const result = FormatUtil.parseDate('500101', { useCalendar: true });
         expect(result.getFullYear()).toBe(1950);
      });

      it('should use calendar with short year and firstActiveYear < 2000 (year < firstActiveYear)', () => {
         Configuration.update({ firstActiveDate: new Date(1960, 0, 1) } as IUserContext);
         spyOn(Configuration, 'getDateFormat').and.returnValue('yyMMdd');
         const result = FormatUtil.parseDate('500101', { useCalendar: true });
         expect(result.getFullYear()).toBe(2050);
      });

      it('should skip calendar adjustment when useCalendar is false', () => {
         Configuration.update({ firstActiveDate: new Date(2001, 0, 1) } as IUserContext);
         spyOn(Configuration, 'getDateFormat').and.returnValue('yyMMdd');
         const result = FormatUtil.parseDate('230615', { useCalendar: false });
         // Without calendar adjustment, JS Date interprets year 23 as 1923
         expect(result.getFullYear()).toBe(1923);
      });
   });
});

// ─── Configuration ──────────────────────────────────────────────────────────

describe('Configuration', () => {
   let originalFirstActiveYear: number;
   let originalUserContext: IUserContext;

   beforeEach(() => {
      originalFirstActiveYear = Configuration['firstActiveYear'];
      originalUserContext = Configuration['userContext'];
   });

   afterEach(() => {
      Configuration['firstActiveYear'] = originalFirstActiveYear;
      Configuration['userContext'] = originalUserContext;
   });

   it('should return default date format when no user context', () => {
      Configuration['userContext'] = {} as IUserContext;
      expect(Configuration.getDateFormat()).toBe('yyMMdd');
   });

   it('should return user context date format when set', () => {
      Configuration['userContext'] = { dateFormat: 'yyyyMMdd' } as IUserContext;
      expect(Configuration.getDateFormat()).toBe('yyyyMMdd');
   });

   it('should return default decimal separator when no user context', () => {
      Configuration['userContext'] = {} as IUserContext;
      expect(Configuration.getDecimalSeparator()).toBe('.');
   });

   it('should return user context decimal separator when set', () => {
      Configuration['userContext'] = { DCFM: ',' } as IUserContext;
      expect(Configuration.getDecimalSeparator()).toBe(',');
   });

   it('should return first active date', () => {
      const date = new Date(2023, 0, 1);
      Configuration['userContext'] = { firstActiveDate: date } as IUserContext;
      expect(Configuration.getFirstActiveDate()).toBe(date);
   });

   it('should return last active date', () => {
      const date = new Date(2023, 11, 31);
      Configuration['userContext'] = { lastActiveDate: date } as IUserContext;
      expect(Configuration.getLastActiveDate()).toBe(date);
   });

   it('should return first active year as 0 by default', () => {
      Configuration['firstActiveYear'] = 0;
      expect(Configuration.getFirstActiveYear()).toBe(0);
   });

   it('should update first active year from user context', () => {
      Configuration.update({ firstActiveDate: new Date(2023, 0, 1) } as IUserContext);
      expect(Configuration.getFirstActiveYear()).toBe(2023);
   });

   it('should not update first active year when no date', () => {
      Configuration['firstActiveYear'] = 0;
      Configuration.update({} as IUserContext);
      expect(Configuration.getFirstActiveYear()).toBe(0);
   });
});

// ─── CommonUtil (tested via UserServiceCore.addAliases) ─────────────────────

describe('CommonUtil via UserServiceCore', () => {
   let userService: UserServiceCore;

   beforeEach(() => {
      const spy = spyOn(UserServiceCore.prototype as any, 'init').and.callFake(() => {});
      const mockMiService = { execute: () => of({} as IMIResponse) } as IMIService;
      userService = new UserServiceCore(mockMiService);
      spy.and.callThrough();
   });

   it('should map known M3 language codes to IETF tags', () => {
      const testCases = [
         { lanc: 'GB', expected: 'en-US' },
         { lanc: 'DE', expected: 'de-DE' },
         { lanc: 'FR', expected: 'fr-FR' },
         { lanc: 'SE', expected: 'sv-SE' },
         { lanc: 'JP', expected: 'ja-JP' },
         { lanc: 'ES', expected: 'es-ES' },
         { lanc: 'IT', expected: 'it-IT' },
         { lanc: 'NL', expected: 'nl-NL' },
         { lanc: 'NO', expected: 'nb-NO' },
         { lanc: 'FI', expected: 'fi-FI' },
         { lanc: 'DK', expected: 'da-DK' },
         { lanc: 'PL', expected: 'pl-PL' },
         { lanc: 'PT', expected: 'pt-PT' },
         { lanc: 'TR', expected: 'tr-TR' },
         { lanc: 'HU', expected: 'hu-HU' },
         { lanc: 'CZ', expected: 'cs-CZ' },
         { lanc: 'CS', expected: 'zh-CN' },
      ];
      testCases.forEach(({ lanc, expected }) => {
         const context = { LANC: lanc } as IUserContext;
         userService['addAliases'](context);
         expect(context.languageTag).toBe(expected);
      });
   });

   it('should fallback to en-US for unknown language codes', () => {
      spyOn(Log, 'warning').and.callFake(() => {});
      const context = { LANC: 'XX' } as IUserContext;
      userService['addAliases'](context);
      expect(context.languageTag).toBe('en-US');
   });

   it('should map M3 date format codes', () => {
      const testCases = [
         { dtfm: 'YMD', expected: 'yyMMdd' },
         { dtfm: 'YYMMDD', expected: 'yyMMdd' },
         { dtfm: 'YYYYMMDD', expected: 'yyyyMMdd' },
         { dtfm: 'MDY', expected: 'MMddyy' },
         { dtfm: 'MMDDYY', expected: 'MMddyy' },
         { dtfm: 'MMDDYYYY', expected: 'MMddyyyy' },
         { dtfm: 'DMY', expected: 'ddMMyy' },
         { dtfm: 'DDMMYY', expected: 'ddMMyy' },
         { dtfm: 'DDMMYYYY', expected: 'ddMMyyyy' },
      ];
      testCases.forEach(({ dtfm, expected }) => {
         const context = { DTFM: dtfm } as IUserContext;
         userService['addAliases'](context);
         expect(context.dateFormat).toBe(expected);
      });
   });
});

// ─── UserServiceCore ────────────────────────────────────────────────────────

describe('UserServiceCore', () => {
   let userService: UserServiceCore;
   let mockMiService: IMIService;

   beforeEach(() => {
      const spy = spyOn(UserServiceCore.prototype as any, 'init').and.callFake(() => {});
      mockMiService = {
         execute: jasmine.createSpy('execute').and.returnValue(of({} as IMIResponse)),
         instance: {
            updateUserContext: jasmine.createSpy('updateUserContext'),
         },
      } as unknown as IMIService;
      userService = new UserServiceCore(mockMiService);
      spy.and.callThrough();
   });

   it('should return observable from getUserContext', () => {
      const context = { USID: 'TEST' } as IUserContext;
      userService['userContext'] = context;
      userService.getUserContext().subscribe((result) => {
         expect(result).toBe(context);
      });
   });

   it('should queue request when no context available', () => {
      const spyLoadUserId = spyOn(userService as any, 'loadUserId').and.callFake(() => {});
      userService.getUserContext();
      expect(userService['queue'].length).toBe(1);
      expect(spyLoadUserId).toHaveBeenCalled();
   });

   it('should error when user context is not available', (done) => {
      userService['isUserContextAvailable'] = false;
      spyOn(userService as any, 'createErrorContext').and.callFake(() => {});
      userService.getUserContext().subscribe({
         error: () => {
            done();
         },
      });
   });
});

// ─── ApplicationServiceCore ─────────────────────────────────────────────────

describe('ApplicationServiceCore', () => {
   let service: ApplicationServiceCore;

   beforeEach(() => {
      service = new ApplicationServiceCore();
   });

   it('should return true from isH5() when H5 host', () => {
      UserServiceCore.isH5Host = true;
      expect(service.isH5()).toBe(true);
   });

   it('should return false from isH5() when not H5 host', () => {
      UserServiceCore.isH5Host = false;
      expect(service.isH5()).toBe(false);
   });

   it('should send launch message via postMessage', () => {
      const spySendMessage = spyOn(service as any, 'sendMessage').and.callFake(() => {});
      service.launch('bookmark://CRS610');
      expect(spySendMessage).toHaveBeenCalled();
      const msg = spySendMessage.calls.first().args[0] as any;
      expect(msg.m3Command).toBe('launch');
      expect(msg.m3Parameter.link).toBe('bookmark://CRS610');
   });
});
