import LoanPage from './LoanPage';

export const metadata = {
  title: 'სესხი ციფრულად · კრედო ბანკი',
  description: '70 000 ლარამდე სესხი ტელეფონიდან, ფილიალში მისვლის გარეშე.',
};

// The look, from DialKit: ?design=swiss the Swiss grid, ?layout=1 or 2 the other two layouts. ?bar=button the bar of 3 without the
// amount and the length in it. ?purpose=names the names in place of the photo picker in 2 and 3. ?embed=1 hides the panel.
export default async function Page({ searchParams }) {
  const { design, layout, bar, purpose, embed } = await searchParams;
  return <LoanPage initial={{ design, layout, bar, purpose, embed: embed === '1' }} />;
}
