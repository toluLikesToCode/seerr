import { Permission, useUser } from '@app/hooks/useUser';
import posthog from '@app/lib/posthog';
import { useRouter } from 'next/router';
import { useEffect } from 'react';

interface PostHogProviderProps {
  children: React.ReactNode;
}

const PostHogProvider = ({ children }: PostHogProviderProps) => {
  const router = useRouter();
  const { user, hasPermission } = useUser();

  // Pageview tracking via manual capture (posthog is init'd with capture_pageview: false)
  useEffect(() => {
    const handleRouteChange = () => posthog.capture('$pageview');
    // Capture the initial pageview
    posthog.capture('$pageview');
    router.events.on('routeChangeComplete', handleRouteChange);
    return () => {
      router.events.off('routeChangeComplete', handleRouteChange);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Identity management
  useEffect(() => {
    if (user) {
      posthog.identify(String(user.id), {
        email: user.email,
        username: user.displayName,
        userType: user.userType,
        isAdmin: hasPermission(Permission.ADMIN),
      });

      // Session replay: only start if the PostHog feature flag is enabled
      posthog.onFeatureFlags(() => {
        if (posthog.isFeatureEnabled('session-replay-enabled')) {
          posthog.startSessionRecording();
        }
      });
    } else {
      posthog.reset();
    }
  }, [user, hasPermission]);

  return <>{children}</>;
};

export default PostHogProvider;
