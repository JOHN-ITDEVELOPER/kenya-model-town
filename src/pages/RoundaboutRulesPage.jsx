import React from 'react';
import GuideLayout from './GuideLayout';

export default function RoundaboutRulesPage() {
  return (
    <GuideLayout
      currentPath="/roundabout-rules"
      breadcrumbLabel="Roundabout Rules"
      title="How to Use a Roundabout in Kenya"
      subtitle="Master clockwise circulation, giving way to traffic from the right, and exact lane exit options for 4-lane major roads and 3-lane minor roads."
      officialSourceNote="Roundabout priority (give way to traffic from the right) and keep-left circulation are established under the Kenya Highway Code and Traffic Act (Cap. 403). Verify specific multi-lane roundabout markings with your driving school instructor and official NTSA training materials."
    >
      <section className="space-y-3">
        <h2 className="text-xl font-bold text-white">Core Principles of Roundabouts in Kenya</h2>
        <ul className="list-disc list-inside space-y-2 text-slate-300">
          <li>
            <strong>Circulate Clockwise:</strong> Because Kenya drives on the left, all traffic
            enters a roundabout to the left and travels <strong>clockwise</strong> around the
            central island.
          </li>
          <li>
            <strong>Give Way to Traffic on Your Right:</strong> Before entering, yield to vehicles
            already circulating on the roundabout approaching from your right.
          </li>
          <li>
            <strong>Keep in Your Lane:</strong> Choose your entry lane before reaching the
            roundabout. Do not switch rings inside the roundabout.
          </li>
          <li>
            <strong>Exit into the Matching Lane:</strong> Exit from your roundabout ring into the
            corresponding lane on the destination road, while signalling left before your exit.
          </li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-white">
          Major Road (4 Lanes) Roundabout Options
        </h2>
        <p className="text-slate-300">
          On a standard four-lane major road approach, each lane has specific legal exits (counting
          turns clockwise from your entry):
        </p>
        <div className="overflow-x-auto rounded-xl border border-slate-800">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-900 text-emerald-300 text-xs uppercase">
              <tr>
                <th className="px-4 py-3">Approach Lane</th>
                <th className="px-4 py-3">Legal Movements</th>
                <th className="px-4 py-3">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 bg-slate-950/60 text-slate-300">
              <tr>
                <td className="px-4 py-3 font-semibold text-white">Lane 1 (Outermost Left)</td>
                <td className="px-4 py-3">90° Left turn or 0° Straight</td>
                <td className="px-4 py-3">2 options; keep left throughout.</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-semibold text-white">Lane 2</td>
                <td className="px-4 py-3">0° Straight only</td>
                <td className="px-4 py-3">1 option; proceed straight across.</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-semibold text-white">Lane 3</td>
                <td className="px-4 py-3">0° Straight or 90° Right turn</td>
                <td className="px-4 py-3">2 options; stay in Ring 3.</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-semibold text-white">Lane 4 (Innermost Right)</td>
                <td className="px-4 py-3">90° Right, 180° U-Turn, or 270° Left-equivalent</td>
                <td className="px-4 py-3">
                  4 options (including full loop). Cannot go 0° straight.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-white">
          Minor Road (3 Lanes) Roundabout Options
        </h2>
        <div className="overflow-x-auto rounded-xl border border-slate-800">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-900 text-emerald-300 text-xs uppercase">
              <tr>
                <th className="px-4 py-3">Approach Lane</th>
                <th className="px-4 py-3">Legal Movements</th>
                <th className="px-4 py-3">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800 bg-slate-950/60 text-slate-300">
              <tr>
                <td className="px-4 py-3 font-semibold text-white">Lane 1 (Left)</td>
                <td className="px-4 py-3">90° Left or 0° Straight</td>
                <td className="px-4 py-3">2 options; outermost ring.</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-semibold text-white">Lane 2 (Centre)</td>
                <td className="px-4 py-3">0° Straight only</td>
                <td className="px-4 py-3">1 option; Ring 2.</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-semibold text-white">Lane 3 (Innermost Right)</td>
                <td className="px-4 py-3">Straight, Right, U-Turn (Ring 3 / Ring 4)</td>
                <td className="px-4 py-3">
                  5 options taught on the Kenyan model town board depending on target ring.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-white">Test Your Roundabout Decisions</h2>
        <p className="text-slate-300">
          Review the{' '}
          <a
            href="/model-town-board-basics"
            className="text-emerald-300 underline underline-offset-2 hover:text-emerald-200"
          >
            Model Town Board Basics
          </a>{' '}
          or open the{' '}
          <a href="/" className="text-emerald-300 underline underline-offset-2 hover:text-emerald-200">
            interactive simulator
          </a>{' '}
          and turn on <strong>Inspect Rules</strong> to click any roundabout ring and view its
          legal exits.
        </p>
      </section>
    </GuideLayout>
  );
}
