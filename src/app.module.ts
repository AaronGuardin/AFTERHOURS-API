import { Module } from '@nestjs/common';
import { APP_FILTER, APP_INTERCEPTOR } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import type { ConfigType } from '@nestjs/config';
import { createObserveModule } from '@nestjs/observe';

import { envConfig } from './config/env.config.js';

import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';

import { UsersModule } from './users/users.module.js';
import { BeatsModule } from './beats/beats.module.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { AuthModule } from './auth/auth.module.js';

import { ResponseInterceptor } from './common/interceptors/response.interceptor.js';
import { HttpExceptionFilter } from './common/filters/http-exception.filter.js';

export const { ObserveModule, ObserveInstrument } = createObserveModule();

const hasObserveCredentials = Boolean(
  process.env.OBSERVE_APP_KEY?.trim() && process.env.OBSERVE_APP_SECRET?.trim(),
);

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      load: [envConfig],
    }),

    ...(hasObserveCredentials
      ? [
          ObserveModule.forRootAsync({
            inject: [envConfig.KEY],
            useFactory: (config: ConfigType<typeof envConfig>) => {
              if (!config.observe) {
                throw new Error(
                  'Observe configuration is missing despite environment credentials being set',
                );
              }

              return {
                appKey: config.observe.appKey,
                appSecret: config.observe.appSecret,
                serviceId: 'afterhoursapi',
              };
            },
          }),
        ]
      : []),

    UsersModule,
    BeatsModule,
    PrismaModule,
    AuthModule,
  ],

  controllers: [AppController],

  providers: [
    AppService,
    {
      provide: APP_INTERCEPTOR,
      useClass: ResponseInterceptor,
    },
    {
      provide: APP_FILTER,
      useClass: HttpExceptionFilter,
    },
  ],
})
export class AppModule {}
