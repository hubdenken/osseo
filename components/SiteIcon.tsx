import React from 'react';

type IconName =
  | 'activity' | 'arrow-right' | 'check' | 'check-circle' | 'chevron-down' | 'cpu'
  | 'credit-card' | 'facebook' | 'globe' | 'help-circle' | 'home' | 'instagram'
  | 'linkedin' | 'mail' | 'map-pin' | 'menu' | 'message-circle' | 'phone'
  | 'play' | 'timer' | 'trending-up' | 'users' | 'x';

export default function SiteIcon({ name, size = 24, className, strokeWidth, fill }: {
  name: IconName;
  size?: number;
  className?: string;
  strokeWidth?: number;
  fill?: string;
}) {
  return (
    <svg className={className ? 'site-icon ' + className : 'site-icon'} width={size} height={size}
      viewBox="0 0 24 24" strokeWidth={strokeWidth} fill={fill} aria-hidden="true">
      <use href={'/assets/site-icons.svg#' + name} />
    </svg>
  );
}
