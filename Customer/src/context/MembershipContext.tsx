

import {createContext, useContext, type ReactNode} from 'react';
import {useAuthStore} from '../store/authStore';

type MembershipType = 'none' | 'pro' | 'premium' | 'special' | 'junior' | 'general' | 'elite';

type MembershipContextValue = {
  membershipType: MembershipType;
  isPremium: boolean;
  isElite: boolean;
  isPremiumOrElite: boolean;
};

const MembershipContext = createContext<MembershipContextValue>({
  membershipType: 'none',
  isPremium: false,
  isElite: false,
  isPremiumOrElite: false,
});

export function MembershipProvider({children}: {children: ReactNode}) {
  const customer = useAuthStore(state => state.customer);
  const membershipExpired = Boolean(customer?.membershipExpired);
  const rawType = membershipExpired
    ? 'none'
    : String(
    customer?.membershipType ||
      (customer as any)?.membership ||
      (customer as any)?.membershipName ||
      (customer as any)?.membershipPlanName ||
      (customer as any)?.membershipPlan?.id ||
      (customer as any)?.membershipPlan?.planId ||
      (customer as any)?.membershipPlan?.name ||
      (customer as any)?.membershipPlan?.displayName ||
      (customer as any)?.membershipPlanId?.planId ||
      (customer as any)?.activeMembership?.type ||
      (customer as any)?.activeSubscription?.membershipType ||
      'none',
  )
    .trim()
    .toLowerCase();

  const membershipType = (rawType || 'none') as MembershipType;
  const isPremium = rawType === 'premium' || rawType.includes('premium');
  const isElite = rawType === 'elite' || rawType.includes('elite');

  return (
    <MembershipContext.Provider
      value={{
        membershipType,
        isPremium,
        isElite,
        isPremiumOrElite: isPremium || isElite,
      }}
    >
      {children}
    </MembershipContext.Provider>
  );
}

export function useMembership() {
  return useContext(MembershipContext);
}