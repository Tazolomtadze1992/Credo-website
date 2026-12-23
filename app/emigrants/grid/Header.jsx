'use client';

// The page's navigation: ours, one of three ways to mark its two levels, or marketing's pills (22 Dec 2026), picked in DialKit (Page, Navigation)
import { useContext } from 'react';
import { MenuJHeader } from '../../../components/nav-variants/MenuJHeader';
import { NavigationLook } from './lines';

export default function Header() {
  const look = useContext(NavigationLook);
  return <MenuJHeader key={look} look={look === 'ours' ? '' : look} switchable={false} />;
}
