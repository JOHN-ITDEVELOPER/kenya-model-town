import React from 'react';
import GuideLayout from './GuideLayout';

export default function RoadSignsPage() {
  return (
    <GuideLayout
      currentPath="/road-signs"
      breadcrumbLabel="Road Signs & Markings"
      title="Kenyan Road Signs & Markings Guide"
      subtitle="Recognize regulatory, warning, and informatory road signs plus solid, broken, and yellow road markings tested in Kenyan driving theory and model town exams."
      officialSourceNote="Road sign classifications and meanings follow standard East African / Kenyan road signage under the Traffic Act (Cap. 403) and the Kenya Highway Code. Always cross-check specific sign shapes and local test questions against official NTSA and Kenya Highway Code publications."
    >
      <section className="space-y-3">
        <h2 className="text-xl font-bold text-white">Three Main Categories of Road Signs</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-xl border border-rose-500/30 bg-slate-900/70 p-4 space-y-2">
            <h3 className="text-base font-bold text-rose-300">1. Regulatory Signs</h3>
            <p className="text-sm text-slate-300">
              Give mandatory instructions you must obey by law. Usually circular (red border for
              prohibitions/limits, blue fill for mandatory directions), plus the octagonal{' '}
              <strong>STOP</strong> sign and inverted triangle <strong>GIVE WAY</strong> sign.
            </p>
          </div>
          <div className="rounded-xl border border-amber-500/30 bg-slate-900/70 p-4 space-y-2">
            <h3 className="text-base font-bold text-amber-300">2. Warning Signs</h3>
            <p className="text-sm text-slate-300">
              Alert drivers to hazards ahead-such as sharp bends, pedestrian crossings, roundabouts
              ahead, or bumps. Typically triangular with a red border and white or yellow
              background.
            </p>
          </div>
          <div className="rounded-xl border border-sky-500/30 bg-slate-900/70 p-4 space-y-2">
            <h3 className="text-base font-bold text-sky-300">3. Informatory Signs</h3>
            <p className="text-sm text-slate-300">
              Provide helpful route, facility, and destination details-such as directional signs,
              parking indicators, hospitals, or fuel stations. Usually rectangular.
            </p>
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-white">Critical Signs on the Model Town Board</h2>
        <ul className="list-disc list-inside space-y-2 text-slate-300">
          <li>
            <strong>STOP Sign (Octagon):</strong> Come to a complete stop behind the solid white
            stop line, check both ways, and proceed only when safe.
          </li>
          <li>
            <strong>GIVE WAY / Yield Sign (Inverted Triangle):</strong> Slow down and yield to
            priority traffic-especially when entering a{' '}
            <a
              href="/roundabout-rules"
              className="text-emerald-300 underline underline-offset-2 hover:text-emerald-200"
            >
              roundabout
            </a>{' '}
            or merging onto a major road.
          </li>
          <li>
            <strong>No Entry / Road Closed:</strong> Do not enter that lane or median gap; apply{' '}
            <a
              href="/model-town-board-basics"
              className="text-emerald-300 underline underline-offset-2 hover:text-emerald-200"
            >
              Rule 2 or Rule 3
            </a>{' '}
            to find a legal detour.
          </li>
          <li>
            <strong>Pedestrian Crossing:</strong> Yield to pedestrians crossing or waiting to cross.
          </li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-white">Road Markings to Know</h2>
        <div className="space-y-3 text-slate-300">
          <p>
            <strong>Solid White / Yellow Line:</strong> Do not cross or overtake across a continuous
            solid line. On the model town board, a solid yellow kerb or barrier marks a closed lane
            or no-crossing boundary.
          </p>
          <p>
            <strong>Broken White Line:</strong> Separates lanes moving in the same direction (or
            centre lanes where overtaking is permitted when clear). You may change lanes safely
            before a junction when markings are broken.
          </p>
          <p>
            <strong>Directional Lane Arrows:</strong> Painted arrows dictate whether a lane goes
            left, straight, or right-especially approaching roundabouts and{' '}
            <a
              href="/parking-rules"
              className="text-emerald-300 underline underline-offset-2 hover:text-emerald-200"
            >
              parking zones
            </a>
            .
          </p>
        </div>
      </section>
    </GuideLayout>
  );
}
