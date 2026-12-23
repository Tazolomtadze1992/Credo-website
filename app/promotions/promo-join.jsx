'use client';

// გახდი პარტნიორი on the partners tab: a place among the shops, as big as a shop's card, in Credo's moving gradient, so it stands out
// among the gray tiles (23 Dec 2026; it was an empty dashed frame before). The whole card is the link.
import { Card, EmptyPicture } from '../../components/Cards';
import JoinGradient from './JoinGradient';
import MoreLink from '../emigrants/sections/more-link';
import j from './promo-join.module.css';

// Opens marketing's Microsoft Form. A stand-in until they send its address; an http address opens in a new tab.
const FORM_URL = '#become-a-partner';
const LABEL = 'გახდი პარტნიორი';
const link = { href: FORM_URL, ...(FORM_URL.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {}) };

// Stands after this many shops (one less with three in a row, so it ends the first row), and only in the full list, so that it never passes for a search result
export const JOIN_AT = 3;
export const JoinCard = props => <Card {...props} {...link} title={LABEL} picture={<EmptyPicture><JoinGradient />შენი ლოგო</EmptyPicture>} />;
// A filtered list has the link at its end instead
export const EndJoin = () => <p className={j.end}><MoreLink href={FORM_URL}>{LABEL}</MoreLink></p>;
