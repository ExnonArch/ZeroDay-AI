export function GeminiLogo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Gemini logo"
    >
      <path
        d="M12 2C12.55 7.45 16.55 11.45 22 12C16.55 12.55 12.55 16.55 12 22C11.45 16.55 7.45 12.55 2 12C7.45 11.45 11.45 7.45 12 2Z"
        fill="url(#gemini-gradient)"
      />
      <defs>
        <linearGradient id="gemini-gradient" x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse">
          <stop stopColor="#4285F4" />
          <stop offset="0.33" stopColor="#EA4335" />
          <stop offset="0.66" stopColor="#FBBC05" />
          <stop offset="1" stopColor="#34A853" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function GoogleCloudLogo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Google Cloud logo"
    >
      <path
        d="M6.5 17.5h11c2.5 0 4.5-2 4.5-4.5s-2-4.5-4.5-4.5c-.4 0-.8.05-1.15.15C15.7 5.7 13.55 4.5 11 4.5c-3.6 0-6.55 2.65-6.95 6.15C2.05 11.25.5 13.15.5 15.5c0 2.75 2.25 5 5 5h1Z"
        fill="#4285F4"
      />
      <path
        d="M11.5 4.5c2.2 0 4.1 1.2 5.1 3 .3-.07.65-.1 1-.1 2.5 0 4.5 2 4.5 4.5s-2 4.5-4.5 4.5h-11c-2.5 0-4.5-2-4.5-4.5 0-2.15 1.5-3.95 3.5-4.45.35-3.25 3.15-5.8 6.45-5.95Z"
        stroke="#4285F4"
        strokeWidth="0"
        fill="url(#gcloud-gradient)"
      />
      <defs>
        <linearGradient id="gcloud-gradient" x1="0.5" y1="4.5" x2="22" y2="17.5" gradientUnits="userSpaceOnUse">
          <stop stopColor="#4285F4" />
          <stop offset="0.33" stopColor="#EA4335" />
          <stop offset="0.66" stopColor="#FBBC05" />
          <stop offset="1" stopColor="#34A853" />
        </linearGradient>
      </defs>
    </svg>
  );
}
