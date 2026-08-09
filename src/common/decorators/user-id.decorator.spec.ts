import { BadRequestException } from '@nestjs/common';
import { ROUTE_ARGS_METADATA } from '@nestjs/common/constants';
import { UserId, USER_ID_HEADER } from './user-id.decorator';

class DummyController {
  method(): void {}
}

type Factory = (data: unknown, host: unknown) => unknown;

function getFactory(): Factory {
  const key = 'method';
  UserId(undefined)(DummyController.prototype, key, 0);

  const metadata = Reflect.getMetadata(
    ROUTE_ARGS_METADATA,
    DummyController,
    key,
  ) as Record<string, { factory: Factory }>;
  const entry = Object.values(metadata)[0];
  return entry.factory;
}

function makeContext(headers: Record<string, string | undefined>): unknown {
  return {
    switchToHttp: () => ({
      getRequest: () => ({ headers }),
    }),
  };
}

describe('UserId decorator', () => {
  const uuid = '38e7a158-8e3a-4a6a-b2a0-6d1c6e0aa76a';

  it('extrae el uuid del header x-user-id', () => {
    const result = getFactory()(
      undefined,
      makeContext({ [USER_ID_HEADER]: uuid }),
    );
    expect(result).toBe(uuid);
  });

  it('lanza BadRequestException si el header falta', () => {
    expect(() => getFactory()(undefined, makeContext({}))).toThrow(
      BadRequestException,
    );
  });

  it('lanza BadRequestException si el header no es un uuid', () => {
    expect(() =>
      getFactory()(undefined, makeContext({ [USER_ID_HEADER]: 'not-a-uuid' })),
    ).toThrow(BadRequestException);
  });
});
