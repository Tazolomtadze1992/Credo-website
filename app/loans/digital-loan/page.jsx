import LoanPage from './LoanPage';

export const metadata = {
  title: 'სესხი ციფრულად · კრედო ბანკი',
  description: '70 000 ლარამდე სესხი ტელეფონიდან, ფილიალში მისვლის გარეშე.',
};

// The look, from DialKit: ?design=swiss the Swiss grid, ?layout=1 the calculator beside the page. ?income=photos, words, lines or rows
// another way to show the incomes. ?embed=1 hides the panel.
export default async function Page({ searchParams }) {
  const { design, layout, income, embed } = await searchParams;
  return <LoanPage initial={{ design, layout, income, embed: embed === '1' }} />;
}
