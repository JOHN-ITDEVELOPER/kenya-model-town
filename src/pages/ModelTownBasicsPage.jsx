import React from 'react';
import GuideLayout from './GuideLayout';

export default function ModelTownBasicsPage() {
  return (
    <GuideLayout
      currentPath="/model-town-board-basics"
      breadcrumbLabel="Model Town Board Basics"
      title="Model Town Board Basics in Kenya"
      subtitle="Understand the driving school model town Kenya layout, lane numbering, keep-left traffic flow, and the three core routing rules tested during practical driving assessments."
      officialSourceNote="Road-use principles on this page align with standard Kenyan driving school instruction based on the Traffic Act (Cap. 403) and the Kenya Highway Code. Because individual testing centres and examiners may emphasize specific board layouts or local variations, always confirm details with your licensed driving school instructor and official NTSA training materials."
    >
      <section className="space-y-3">
        <h2 className="text-xl font-bold text-white">What Is the Model Town Board?</h2>
        <p className="text-slate-300">
          The <strong>model town board</strong> is a tabletop road-network diagram used in Kenyan
          driving schools and practical driving tests. Instead of driving in live traffic first,
          learners move a miniature car from a starting position to a target spot (often behind
          another parked car) while obeying Kenyan lane discipline, roundabout rules, and parking
          regulations.
        </p>
        <p className="text-slate-300">
          Practicing on an interactive{' '}
          <a href="/" className="text-emerald-300 underline underline-offset-2 hover:text-emerald-200">
            model town board Kenya simulator
          </a>{' '}
          helps you visualize legal paths, closed-lane detours, and exit lanes before your actual
          NTSA driving test model town session.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-white">Key Parts of a Kenyan Model Town Board</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 space-y-2">
            <h3 className="text-base font-bold text-emerald-300">1. Keep-Left Traffic Flow</h3>
            <p className="text-sm text-slate-300">
              In Kenya, vehicles drive on the <strong>left-hand side</strong> of the road. On a
              two-way road, oncoming traffic stays to your right, and you must never cross a
              solid center divider or median island.
            </p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 space-y-2">
            <h3 className="text-base font-bold text-emerald-300">2. Major Road (4 Lanes)</h3>
            <p className="text-sm text-slate-300">
              A dual carriageway with four lanes in each direction separated by a central median
              island. Lane 1 is the outermost left lane; Lane 4 is the innermost right lane next to
              the median.
            </p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 space-y-2">
            <h3 className="text-base font-bold text-emerald-300">3. Minor Road (3 Lanes)</h3>
            <p className="text-sm text-slate-300">
              A three-lane approach road where Lane 1 is on the far left, Lane 2 is the centre
              lane, and Lane 3 is the innermost right lane.
            </p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4 space-y-2">
            <h3 className="text-base font-bold text-emerald-300">4. Central Roundabout</h3>
            <p className="text-sm text-slate-300">
              Connects the major and minor roads with concentric rings matching the approach lanes.
              See our{' '}
              <a
                href="/roundabout-rules"
                className="text-emerald-300 underline underline-offset-2 hover:text-emerald-200"
              >
                Roundabout Rules guide
              </a>{' '}
              for exact lane options.
            </p>
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-white">The Three Core Model Town Board Rules</h2>
        <p className="text-slate-300">
          When an examiner asks you to move one vehicle behind another on the driving school model
          town Kenya board, you apply these three rules in strict priority order:
        </p>
        <ol className="list-decimal list-inside space-y-2 text-slate-300 bg-slate-900/70 border border-slate-800 rounded-xl p-5">
          <li>
            <strong>Rule 1 — Shortest &amp; Most Correct Route (No Parking):</strong> Always choose
            the shortest legal route that obeys all lane arrows, roundabout rules, and{' '}
            <a
              href="/road-signs"
              className="text-emerald-300 underline underline-offset-2 hover:text-emerald-200"
            >
              road signs
            </a>{' '}
            without entering any parking zone.
          </li>
          <li>
            <strong>Rule 2 — Longest &amp; Most Correct Route (No Parking):</strong> If the shortest
            route is blocked (for example, a closed lane or barrier), take the next longest legal
            route—such as circulating a full roundabout U-turn—still without using parking.
          </li>
          <li>
            <strong>Rule 3 — Use Parking as a Last Resort:</strong> Only enter a{' '}
            <a
              href="/parking-rules"
              className="text-emerald-300 underline underline-offset-2 hover:text-emerald-200"
            >
              parking zone
            </a>{' '}
            to turn around or reach your destination when no legal road-only route exists.
          </li>
        </ol>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-white">Common Mistakes to Avoid</h2>
        <ul className="list-disc list-inside space-y-2 text-slate-300">
          <li>Changing lanes inside the roundabout instead of choosing the right lane before entry.</li>
          <li>Crossing a closed median gap or driving the wrong way on a one-way lane.</li>
          <li>Cutting through angle or flush parking bays when a legal road route is still open.</li>
          <li>Failing to maintain the same lane number when exiting the roundabout.</li>
        </ul>
      </section>
    </GuideLayout>
  );
}
