import { getClientIp } from '@supercharge/request-ip';
import type { Request } from 'express';
import UAParser from 'ua-parser-js';

export interface RequestAnalyticsContext {
  ip: string | undefined;
  browser: string | undefined;
  browserVersion: string | undefined;
  os: string | undefined;
  osVersion: string | undefined;
  deviceType: string | undefined;
  userAgent: string | undefined;
}

export function getRequestContext(req: Request): RequestAnalyticsContext {
  const ip = getClientIp(req) ?? undefined;
  const ua = req.headers['user-agent'];
  const parser = ua ? UAParser(ua) : undefined;

  return {
    ip,
    browser: parser?.browser.name,
    browserVersion: parser?.browser.version,
    os: parser?.os.name,
    osVersion: parser?.os.version,
    deviceType: parser?.device.type ?? 'desktop',
    userAgent: ua,
  };
}
