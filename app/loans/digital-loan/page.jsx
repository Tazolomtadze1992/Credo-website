import LoanPage from './LoanPage';

export const metadata = {
  title: 'სესხი ციფრულად · კრედო ბანკი',
  description: '70 000 ლარამდე სესხი ტელეფონიდან, ფილიალში მისვლის გარეშე.',
};

// The look, from DialKit: ?design=swiss the Swiss grid, ?layout=2 or 3 the other two layouts. ?bar=controls the bar of 3 with the
// amount and the length in it. ?purpose=picker the photo picker in 2 and 3. ?embed=1 hides the panel.
export default async function Page({ searchParams }) {
  const { design, layout, bar, purpose, embed } = await searchParams;
  return <LoanPage initial={{ design, layout, bar, purpose, embed: embed === '1' }} />;
}
