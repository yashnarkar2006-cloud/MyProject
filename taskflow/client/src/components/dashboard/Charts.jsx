import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { PRIORITY_COLORS, STATUS_COLORS } from '../../utils/constants';

const TICK = { fill: '#94a3b8', fontSize: 12 };
const GRID = 'rgba(148,163,184,0.2)';
const TOOLTIP = { borderRadius: 12, border: '1px solid rgba(148,163,184,0.25)', fontSize: 12 };

function Donut({ data, colors, centerLabel, centerValue }) {
  const total = data.reduce((s, d) => s + d.value, 0);
  return (
    <div className="relative h-60">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={data} dataKey="value" nameKey="name" innerRadius={58} outerRadius={85} paddingAngle={3} stroke="none">
            {data.map((d) => (
              <Cell key={d.name} fill={colors[d.name]} />
            ))}
          </Pie>
          <Tooltip contentStyle={TOOLTIP} />
          <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
        </PieChart>
      </ResponsiveContainer>
      <div className="pointer-events-none absolute inset-x-0 top-[34%] text-center">
        <p className="text-2xl font-bold">{centerValue ?? total}</p>
        <p className="text-[11px] text-slate-400">{centerLabel}</p>
      </div>
    </div>
  );
}

export const StatusChart = ({ data }) => <Donut data={data} colors={STATUS_COLORS} centerLabel="tasks" />;
export const PriorityChart = ({ data }) => <Donut data={data} colors={PRIORITY_COLORS} centerLabel="tasks" />;

export function WeeklyChart({ data }) {
  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} barGap={4}>
          <CartesianGrid vertical={false} stroke={GRID} />
          <XAxis dataKey="day" tick={TICK} axisLine={false} tickLine={false} />
          <YAxis allowDecimals={false} tick={TICK} axisLine={false} tickLine={false} width={24} />
          <Tooltip contentStyle={TOOLTIP} cursor={{ fill: 'rgba(99,102,241,0.08)' }} />
          <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
          <Bar dataKey="created" name="Created" fill="#6366F1" radius={[6, 6, 0, 0]} maxBarSize={22} />
          <Bar dataKey="completed" name="Completed" fill="#22c55e" radius={[6, 6, 0, 0]} maxBarSize={22} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function MemberChart({ data }) {
  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" barSize={12}>
          <CartesianGrid horizontal={false} stroke={GRID} />
          <XAxis type="number" allowDecimals={false} tick={TICK} axisLine={false} tickLine={false} />
          <YAxis type="category" dataKey="name" tick={TICK} axisLine={false} tickLine={false} width={60} />
          <Tooltip contentStyle={TOOLTIP} cursor={{ fill: 'rgba(99,102,241,0.08)' }} />
          <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
          <Bar dataKey="completed" name="Completed" stackId="a" fill="#22c55e" />
          <Bar dataKey="pending" name="Pending" stackId="a" fill="#6366F1" radius={[0, 6, 6, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
