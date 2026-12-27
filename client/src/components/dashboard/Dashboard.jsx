import React, { useContext, useEffect, useState } from 'react';
import Context from '../../Context';
import { useNavigate } from 'react-router-dom';

import {
  Building, Globe, Mail, Tag, FileText, PenTool, Book, Briefcase,
  BookOpen, Calendar, Pencil, ExternalLink,
} from 'lucide-react';

import {
  BarChart, Bar, XAxis, YAxis, Tooltip, Legend,
  PieChart, Pie, Cell, ResponsiveContainer, CartesianGrid,
  LineChart, Line,
} from 'recharts';

// One color + icon per entity, reused across every chart and card so a given
// activity always reads as the same color. Hues are the validated categorical
// palette (dataviz skill), assigned so the bar/line series land on adjacent
// palette slots that clear the colorblind-safety gates.
const SERIES = {
  courses: { label: 'Courses', color: '#ee7fac', icon: BookOpen, route: '/courses' },
  journals: { label: 'Journals', color: '#257de0', icon: FileText, route: '/journals' },
  books: { label: 'Books', color: '#00b894', icon: Book, route: '/books' },
  conferences: { label: 'Conferences', color: '#f47230', icon: Briefcase, route: '/conferences' },
  patents: { label: 'Patents', color: '#f2a600', icon: PenTool, route: '/patents' },
  events: { label: 'Events', color: '#008a17', icon: Calendar, route: '/events' },
};

const RESOURCE_KEYS = Object.keys(SERIES);
const PUBLICATION_KEYS = ['journals', 'conferences', 'books', 'patents'];

const AXIS_TICK = { fill: '#64748b', fontSize: 12 };
const TOOLTIP_STYLE = {
  borderRadius: 10,
  border: '1px solid #e2e8f0',
  boxShadow: '0 10px 25px -5px rgb(15 23 42 / 0.12)',
  fontSize: 13,
};

export default function Dashboard() {
  const context = useContext(Context.Context);
  const authUser = context.authenticatedUser;
  const navigate = useNavigate();

  const [counts, setCounts] = useState(
    Object.fromEntries(RESOURCE_KEYS.map((k) => [k, 0]))
  );
  const [yearlyData, setYearlyData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!authUser) return;
    document.title = 'Dashboard | FCMS';

    const fetchData = async () => {
      try {
        // The API already scopes every list to the authenticated user.
        const data = await Promise.all(
          RESOURCE_KEYS.map((r) => context.data.getResources(r, authUser.token))
        );
        const byKey = Object.fromEntries(RESOURCE_KEYS.map((k, i) => [k, data[i]]));

        setCounts(Object.fromEntries(RESOURCE_KEYS.map((k) => [k, byKey[k].length])));

        const currentYear = new Date().getFullYear();
        const years = Array.from({ length: 4 }, (_, i) => currentYear - (3 - i));

        const yearCount = (items, year) =>
          items.filter(
            (item) =>
              item.publicationDate &&
              new Date(item.publicationDate).getFullYear() === year
          ).length;

        setYearlyData(
          years.map((year) => ({
            year,
            ...Object.fromEntries(
              PUBLICATION_KEYS.map((k) => [k, yearCount(byKey[k], year)])
            ),
          }))
        );
        setIsLoading(false);
      } catch (error) {
        console.error('Dashboard fetch error', error);
        setIsLoading(false);
      }
    };

    fetchData();
  }, [authUser, context.data]);

  if (!authUser) {
    return <div className="page text-center text-slate-500">No user data available.</div>;
  }

  const fullName = `${authUser.designation ? authUser.designation + ' ' : ''}${authUser.firstName} ${authUser.lastName}`;
  const avatar = `${authUser.firstName?.[0] || ''}${authUser.lastName?.[0] || ''}`.toUpperCase();
  const interests = (authUser.areasOfInterest || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const pieData = RESOURCE_KEYS
    .map((k) => ({ key: k, name: SERIES[k].label, value: counts[k], color: SERIES[k].color }))
    .filter((d) => d.value > 0);

  const totalActivities = RESOURCE_KEYS.reduce((sum, k) => sum + counts[k], 0);

  return (
    <div className="page animate-fade-in-up">

      {/* Profile hero */}
      <section className="card mb-6 overflow-hidden">
        <div className="h-20 bg-gradient-to-r from-brand-600 via-brand-500 to-violet-500" />
        <div className="px-6 pb-6">
          <div className="-mt-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex items-end gap-4">
              <span className="grid h-20 w-20 shrink-0 place-items-center rounded-2xl border-4 border-white bg-brand-600 text-2xl font-bold text-white shadow-md">
                {avatar}
              </span>
              <div className="pb-1">
                <h1 className="page-title pb-0.5">{fullName}</h1>
                {authUser.affiliation && (
                  <p className="mt-2 flex items-center gap-1.5 text-sm text-slate-500">
                    <Building className="h-4 w-4" />
                    {authUser.affiliation}
                  </p>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigate(`/user/${authUser.id}/update`)}
              className="btn btn-secondary self-start sm:self-auto"
            >
              <Pencil className="h-4 w-4" />
              Edit profile
            </button>
          </div>

          <div className="mt-5 grid gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2">
            <div className="flex items-center gap-2 text-sm text-slate-600">
              <Mail className="h-4 w-4 shrink-0 text-slate-400" />
              <span className="truncate">{authUser.emailAddress}</span>
            </div>
            {authUser.homepage && (
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <Globe className="h-4 w-4 shrink-0 text-slate-400" />
                <a
                  href={authUser.homepage}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 truncate text-brand-600 hover:text-brand-700 hover:underline"
                >
                  {authUser.homepage}
                  <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                </a>
              </div>
            )}
            {interests.length > 0 && (
              <div className="flex items-start gap-2 text-sm text-slate-600 sm:col-span-2">
                <Tag className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                <div className="flex flex-wrap gap-2">
                  {interests.map((interest) => (
                    <span key={interest} className="badge">{interest}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Stat cards */}
      <section className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        {RESOURCE_KEYS.map((key) => {
          const { label, color, icon: Icon, route } = SERIES[key];
          return (
            <button
              key={key}
              type="button"
              aria-label={`View ${label}`}
              onClick={() => navigate(route)}
              className="card group p-4 text-left transition-shadow hover:shadow-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
            >
              <span
                className="grid h-10 w-10 place-items-center rounded-lg"
                style={{ backgroundColor: `${color}1a`, color }}
              >
                <Icon className="h-5 w-5" />
              </span>
              <p className="mt-3 text-3xl font-bold tabular-nums text-slate-900">
                {isLoading ? '—' : counts[key]}
              </p>
              <p className="text-sm font-medium text-slate-500">{label}</p>
            </button>
          );
        })}
      </section>

      {/* Charts */}
      <section className="grid gap-6 lg:grid-cols-5">
        {/* Distribution */}
        <div className="card p-6 lg:col-span-2">
          <h2 className="text-lg font-semibold text-slate-900">Activity distribution</h2>
          <p className="page-subtitle mb-4">{totalActivities} total records</p>
          {pieData.length === 0 ? (
            <EmptyChart />
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={58}
                  outerRadius={95}
                  paddingAngle={2}
                  dataKey="value"
                  stroke="#ffffff"
                  strokeWidth={2}
                >
                  {pieData.map((entry) => (
                    <Cell key={entry.key} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={TOOLTIP_STYLE} />
                <Legend
                  iconType="circle"
                  wrapperStyle={{ fontSize: 13, color: '#475569' }}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Publications per year (bar) */}
        <div className="card p-6 lg:col-span-3">
          <h2 className="text-lg font-semibold text-slate-900">Publications per year</h2>
          <p className="page-subtitle mb-4">Last 4 years</p>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={yearlyData} barGap={2} barCategoryGap="20%">
              <CartesianGrid vertical={false} stroke="#e7e7e7" />
              <XAxis dataKey="year" tick={AXIS_TICK} tickLine={false} axisLine={{ stroke: '#cbd5e1' }} />
              <YAxis tick={AXIS_TICK} tickLine={false} axisLine={false} allowDecimals={false} />
              <Tooltip contentStyle={TOOLTIP_STYLE} cursor={{ fill: 'rgba(100,116,139,0.08)' }} />
              <Legend iconType="circle" wrapperStyle={{ fontSize: 13, color: '#475569' }} />
              {PUBLICATION_KEYS.map((k) => (
                <Bar key={k} dataKey={k} name={SERIES[k].label} fill={SERIES[k].color} radius={[4, 4, 0, 0]} />
              ))}
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Research output over time (line) */}
        <div className="card p-6 lg:col-span-5">
          <h2 className="text-lg font-semibold text-slate-900">Research output over time</h2>
          <p className="page-subtitle mb-4">Trend across the last 4 years</p>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={yearlyData}>
              <CartesianGrid vertical={false} stroke="#e7e7e7" />
              <XAxis dataKey="year" tick={AXIS_TICK} tickLine={false} axisLine={{ stroke: '#cbd5e1' }} />
              <YAxis tick={AXIS_TICK} tickLine={false} axisLine={false} allowDecimals={false} />
              <Tooltip contentStyle={TOOLTIP_STYLE} />
              <Legend iconType="circle" wrapperStyle={{ fontSize: 13, color: '#475569' }} />
              {PUBLICATION_KEYS.map((k) => (
                <Line
                  key={k}
                  type="monotone"
                  dataKey={k}
                  name={SERIES[k].label}
                  stroke={SERIES[k].color}
                  strokeWidth={2}
                  dot={{ r: 3 }}
                  activeDot={{ r: 5 }}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}

function EmptyChart() {
  return (
    <div className="grid h-[280px] place-items-center text-sm text-slate-400">
      No data yet — add some records to see the breakdown.
    </div>
  );
}
