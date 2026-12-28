import { SOURCES } from '../data/sources';
import { PRODUCTS } from '../data/catalog';
import { TDS } from '../lib/contaminants';
import { back } from '../lib/router';
import type { SourceId } from '../types';
import { Sources, StackHeader } from '../components/ui';

export function Method() {
  const ids = Object.keys(SOURCES) as SourceId[];
  return (
    <main>
      <StackHeader title="How scores work" onBack={() => back('me')} />
      <p className="lede">A score runs from 0 to 100. Green starts at 70 and amber at 40. The same formula runs on every product, and no brand can pay to change it.</p>
      <ul className="parts big"><li><p><b>Nutrition</b><span>60 points</span></p><div className="bar one"><i className="good" style={{ width: '60%' }} /></div><p>The 2023 Nutri-Score formula used on packages in several European countries. Calories, sugar, saturated fat and salt lower it. Fiber and protein raise it.</p></li>
        <li><p><b>Processing</b><span>25 points</span></p><div className="bar one"><i className="good" style={{ width: '25%' }} /></div><p>Full points for whole foods and 17 for simple recipes. Ultra-processed foods start at 10 and lose 2 for each further industrial ingredient in the NOVA system.</p></li>
        <li><p><b>Additives</b><span>15 points</span></p><div className="bar one"><i className="good" style={{ width: '15%' }} /></div><p>Lose all 15 if a government body withdrew approval, 6 if it is under formal review or a government review found concern, and 3 for early human evidence.</p></li></ul>
      <div className="section-head"><h2>What is ours and what is not</h2></div>
      <p>The nutrition formula and the processing system come from published research. The 60, 25 and 15 weighting and the additive deductions are our own choice, and no agency endorses them.</p>
      <div className="section-head"><h2>What never changes a score</h2></div>
      <p>Seed oils, bioengineered crops, glyphosate and heavy metals. You can still get alerts for all of them. The evidence on seed oils points the other way, and the contaminant tests cover food types, not single brands.</p>
      <div className="section-head"><h2>Limits</h2></div>
      <p>The {PRODUCTS.length} built-in products are real USDA label records, some of them several years old. Package photos are not included, so packs are drawn. The {TDS.length} FDA foods are national averages, and many rest on three samples.</p>
      <p>Protein powders and dry mixes are scored as sold, not as prepared. Fruit and vegetable content earns credit only for whole produce, because U.S. labels do not state it.</p>
      <p>This is general information, not medical advice.</p>
      <div className="section-head"><h2>Government sources</h2></div>
      <Sources ids={ids.filter((i) => SOURCES[i].kind === 'Government')} />
      <div className="section-head"><h2>Peer-reviewed sources</h2></div>
      <Sources ids={ids.filter((i) => SOURCES[i].kind === 'Peer reviewed')} />
    </main>
  );
}
