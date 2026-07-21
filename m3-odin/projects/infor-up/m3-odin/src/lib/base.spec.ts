import { CoreBase, ErrorState } from './base';
import { Log } from './log';
import { IErrorState } from './types';

describe('ErrorState', () => {
    it('shoud return no error', () => {
        const error = new ErrorState();
        expect(error.hasError()).toBe(false);
    });

    it('shoud return a error', () => {
        const errorWithErrorMessage = new ErrorState() as IErrorState;
        errorWithErrorMessage.errorMessage = 'foo';
        expect(errorWithErrorMessage.hasError()).toBe(true);

        const errorWithErrorCode = new ErrorState() as IErrorState;
        errorWithErrorCode.errorCode = 'foo';
        expect(errorWithErrorCode.hasError()).toBe(true);

        const errorWithError = new ErrorState() as IErrorState;
        errorWithError.error = 'foo';
        expect(errorWithError.hasError()).toBe(true);
    });
});

describe('CoreBase', () => {
    it('should log error', () => {
        const name = 'Error';
        const base = new CoreBase(name);
        const message = 'Foo';
        const ex = new Error();
        spyOn(Log, 'error').and.callFake(() => { /* noop */ });

        base['logError'](message, ex);
        expect(Log.error).toHaveBeenCalledWith(`[${name}] ${message}`, ex);
    });

    it('should log warning', () => {
        const name = 'Warning';
        const base = new CoreBase(name);
        const message = 'Foo';
        spyOn(Log, 'warning').and.callFake(() => { /* noop */ });

        base['logWarning'](message);
        expect(Log.warning).toHaveBeenCalledWith(`[${name}] ${message}`);
    });

    it('should log info', () => {
        const name = 'Info';
        const base = new CoreBase(name);
        const message = 'Foo';
        spyOn(Log, 'info').and.callFake(() => { /* noop */ });

        base['logInfo'](message);
        expect(Log.info).toHaveBeenCalledWith(`[${name}] ${message}`);
    });

    it('should log debug', () => {
        const name = 'Info';
        const base = new CoreBase(name);
        const message = 'Foo';
        const ex = new Error();
        spyOn(Log, 'debug').and.callFake(() => { /* noop */ });

        base['logDebug'](message, ex);
        expect(Log.debug).toHaveBeenCalledWith(`[${name}] ${message}`, ex);
    });

    it('should return debug flag', () => {
        const base = new CoreBase('');
        spyOn(Log, 'isDebug').and.returnValue(true);

        expect(base['isDebug']()).toBe(true);
    });
});