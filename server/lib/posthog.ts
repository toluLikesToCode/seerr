import { PostHog } from 'posthog-node';

const apiKey = process.env.NEXT_PUBLIC_POSTHOG_KEY;
const host = process.env.NEXT_PUBLIC_POSTHOG_HOST ?? 'https://us.i.posthog.com';

let _client: PostHog | undefined;

function getClient(): PostHog | undefined {
  if (!apiKey) {
    return undefined;
  }
  if (!_client) {
    _client = new PostHog(apiKey, { host });

    process.once('SIGTERM', () => _client?.shutdown());
    process.once('SIGINT', () => _client?.shutdown());
  }
  return _client;
}

export function captureServerEvent(
  distinctId: string,
  event: string,
  properties?: Record<string, unknown>
): void {
  getClient()?.capture({ distinctId, event, properties });
}

export function identifyServerUser(
  distinctId: string,
  userProperties: Record<string, unknown>
): void {
  getClient()?.identify({ distinctId, properties: userProperties });
}
