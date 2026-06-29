export function appUrl() {
  return (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(
    /\/$/,
    "",
  );
}

export function subscriptionUrl(token: string) {
  return `${appUrl()}/sub/${token}?app=xray`;
}

export function userPanelUrl(token: string) {
  return `${appUrl()}/u/${token}`;
}
