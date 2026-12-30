"use client";

import { getGoogleCmpConfig } from "@/lib/google-cmp";

const config = getGoogleCmpConfig();

export default function ConsentSettingsButton() {
  if (!config.enabled) return null;

  return (
    <button
      type="button"
      className="w-fit text-left text-sm text-[#475569] transition hover:text-[#1D4ED8]"
      onClick={() => {
        window.googlefc = window.googlefc || {};
        window.googlefc.callbackQueue = window.googlefc.callbackQueue || [];
        window.googlefc.callbackQueue.push(
          window.googlefc.showRevocationMessage,
        );
      }}
    >
      Privacy and cookie settings
    </button>
  );
}
