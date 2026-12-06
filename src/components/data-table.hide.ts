/** Container-query hide classes, one per 20 px step; each is a full literal so a Tailwind scan of dist finds it. */
const HIDE_BELOW: Record<number, string> = {
  320: '@max-[320px]:hidden',
  340: '@max-[340px]:hidden',
  360: '@max-[360px]:hidden',
  380: '@max-[380px]:hidden',
  400: '@max-[400px]:hidden',
  420: '@max-[420px]:hidden',
  440: '@max-[440px]:hidden',
  460: '@max-[460px]:hidden',
  480: '@max-[480px]:hidden',
  500: '@max-[500px]:hidden',
  520: '@max-[520px]:hidden',
  540: '@max-[540px]:hidden',
  560: '@max-[560px]:hidden',
  580: '@max-[580px]:hidden',
  600: '@max-[600px]:hidden',
  620: '@max-[620px]:hidden',
  640: '@max-[640px]:hidden',
  660: '@max-[660px]:hidden',
  680: '@max-[680px]:hidden',
  700: '@max-[700px]:hidden',
  720: '@max-[720px]:hidden',
  740: '@max-[740px]:hidden',
  760: '@max-[760px]:hidden',
  780: '@max-[780px]:hidden',
  800: '@max-[800px]:hidden',
  820: '@max-[820px]:hidden',
  840: '@max-[840px]:hidden',
  860: '@max-[860px]:hidden',
  880: '@max-[880px]:hidden',
  900: '@max-[900px]:hidden',
  920: '@max-[920px]:hidden',
  940: '@max-[940px]:hidden',
  960: '@max-[960px]:hidden',
  980: '@max-[980px]:hidden',
  1000: '@max-[1000px]:hidden',
  1020: '@max-[1020px]:hidden',
  1040: '@max-[1040px]:hidden',
  1060: '@max-[1060px]:hidden',
  1080: '@max-[1080px]:hidden',
  1100: '@max-[1100px]:hidden',
  1120: '@max-[1120px]:hidden',
  1140: '@max-[1140px]:hidden',
  1160: '@max-[1160px]:hidden',
  1180: '@max-[1180px]:hidden',
  1200: '@max-[1200px]:hidden',
  1220: '@max-[1220px]:hidden',
  1240: '@max-[1240px]:hidden',
  1260: '@max-[1260px]:hidden',
  1280: '@max-[1280px]:hidden',
};

const MIN = 320;
const MAX = 1280;

/** The class that hides a cell when the table is narrower than `hideBelow` px, rounded up to 20 px. */
export const hideBelowClass = (hideBelow: number | undefined): string | undefined => {
  if (hideBelow === undefined || Number.isNaN(hideBelow)) return undefined;
  const step = Math.min(MAX, Math.max(MIN, Math.ceil(hideBelow / 20) * 20));
  return HIDE_BELOW[step];
};
