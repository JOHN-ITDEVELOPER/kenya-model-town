import React from 'react';
import GuideLayout from './GuideLayout';

export default function ParkingRulesPage() {
  return (
    <GuideLayout
      currentPath="/parking-rules"
      breadcrumbLabel="Parking Rules"
      title="Model Town Board Parking Rules in Kenya"
      subtitle="Learn the difference between controlled angle parking and flush (parallel) parking, how to enter and exit each bay, and when Rule 3 allows parking as a last resort."
      officialSourceNote="Model town parking conventions reflect standard Kenyan driving school instruction aligned with the Kenya Highway Code and Traffic Act (Cap. 403). Specific parking bay layouts can vary slightly between model town boards-confirm your driving school's board layout with your instructor."
    >
      <section className="space-y-3">
        <h2 className="text-xl font-bold text-white">Two Types of Parking on the Model Town Board</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5 space-y-2">
            <h3 className="text-base font-bold text-emerald-300">
              1. Controlled (Angle) Parking
            </h3>
            <ul className="list-disc list-inside text-sm text-slate-300 space-y-1.5">
              <li>Bays are angled (typically 45°) and separated by painted bay lines.</li>
              <li>Enter from the designated entry lane, driving forward into an empty bay.</li>
              <li>Exit by reversing carefully into the exit lane while keeping left.</li>
              <li>
                Do not drive straight through angle parking as a shortcut unless Rule 3 applies.
              </li>
            </ul>
          </div>

          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-5 space-y-2">
            <h3 className="text-base font-bold text-emerald-300">
              2. Flush (Parallel / Uncontrolled) Parking
            </h3>
            <ul className="list-disc list-inside text-sm text-slate-300 space-y-1.5">
              <li>Bays run parallel alongside the road kerb.</li>
              <li>Enter from the rear/entry side and exit forward into the adjacent traffic lane.</li>
              <li>Park close and parallel to the kerb without blocking live traffic lanes.</li>
              <li>Check mirrors and blind spots before pulling out into traffic.</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-white">
          Rule 3: Using Parking as a Last Resort
        </h2>
        <p className="text-slate-300">
          Under the{' '}
          <a
            href="/model-town-board-basics"
            className="text-emerald-300 underline underline-offset-2 hover:text-emerald-200"
          >
            three core model town board rules
          </a>
          , you must <strong>never</strong> use a parking zone as a shortcut if a road-only route
          (Rule 1 shortest or Rule 2 longest) is open.
        </p>
        <p className="text-slate-300">
          Only when barriers or closed lanes block every legal{' '}
          <a
            href="/roundabout-rules"
            className="text-emerald-300 underline underline-offset-2 hover:text-emerald-200"
          >
            roundabout
          </a>{' '}
          and road path does Rule 3 permit entering a parking zone, turning legally within the bay
          rules, and exiting to reach your target position.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-white">Practice Closed-Lane &amp; Parking Scenarios</h2>
        <p className="text-slate-300">
          Open the{' '}
          <a href="/" className="text-emerald-300 underline underline-offset-2 hover:text-emerald-200">
            Kenya Model Town Board simulator
          </a>{' '}
          and try Challenge #2 (Parking as Last Resort) or switch to{' '}
          <strong>Instructor Sandbox</strong> to place roadblocks and test how parking rules
          respond.
        </p>
      </section>
    </GuideLayout>
  );
}
