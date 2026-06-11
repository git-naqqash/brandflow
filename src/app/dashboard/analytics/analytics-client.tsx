"use client";

import * as React from "react";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { TwitterIcon, FacebookIcon, InstagramIcon, LinkedinIcon } from "@/components/shared/icons";

const audienceData = [
  { month: "Jan", Facebook: 12000, Instagram: 8500, Twitter: 5000, LinkedIn: 4000 },
  { month: "Feb", Facebook: 12500, Instagram: 9200, Twitter: 5300, LinkedIn: 4400 },
  { month: "Mar", Facebook: 13200, Instagram: 10400, Twitter: 5800, LinkedIn: 4900 },
  { month: "Apr", Facebook: 14000, Instagram: 11800, Twitter: 6100, LinkedIn: 5600 },
  { month: "May", Facebook: 14800, Instagram: 13200, Twitter: 6600, LinkedIn: 6500 },
  { month: "Jun", Facebook: 15400, Instagram: 14800, Twitter: 7100, LinkedIn: 7931 },
];

const engagementData = [
  { name: "Facebook", engagement: 3.2, reach: 24500, clicks: 1240 },
  { name: "Instagram", engagement: 6.4, reach: 38200, clicks: 3100 },
  { name: "Twitter", engagement: 2.8, reach: 18900, clicks: 850 },
  { name: "LinkedIn", engagement: 5.1, reach: 14200, clicks: 1540 },
];

export function AnalyticsClient() {
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="h-80 flex items-center justify-center text-slate-400 bg-white border">
          Loading charts...
        </Card>
        <Card className="h-80 flex items-center justify-center text-slate-400 bg-white border">
          Loading charts...
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Audience Growth Chart */}
        <Card className="border border-slate-200 bg-white shadow-xs rounded-2xl overflow-hidden">
          <CardHeader className="p-5 border-b border-slate-50">
            <CardTitle>Audience Growth</CardTitle>
            <CardDescription>Followers trajectory over the last 6 months</CardDescription>
          </CardHeader>
          <CardContent className="p-5">
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={audienceData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#ffffff",
                      border: "1px solid #e2e8f0",
                      borderRadius: "8px",
                      fontSize: "12px",
                      boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: "11px", paddingTop: "10px" }} />
                  <Line type="monotone" dataKey="Instagram" stroke="#db2777" strokeWidth={2} dot={{ r: 3 }} />
                  <Line type="monotone" dataKey="Facebook" stroke="#2563eb" strokeWidth={2} dot={{ r: 3 }} />
                  <Line type="monotone" dataKey="LinkedIn" stroke="#4f46e5" strokeWidth={2} dot={{ r: 3 }} />
                  <Line type="monotone" dataKey="Twitter" stroke="#0f172a" strokeWidth={2} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Engagement Rate Chart */}
        <Card className="border border-slate-200 bg-white shadow-xs rounded-2xl overflow-hidden">
          <CardHeader className="p-5 border-b border-slate-50">
            <CardTitle>Engagement Rate (%)</CardTitle>
            <CardDescription>Average post interaction rate per network</CardDescription>
          </CardHeader>
          <CardContent className="p-5">
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={engagementData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} unit="%" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#ffffff",
                      border: "1px solid #e2e8f0",
                      borderRadius: "8px",
                      fontSize: "12px",
                      boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
                    }}
                  />
                  <Bar dataKey="engagement" fill="#0d9488" radius={[4, 4, 0, 0]} barSize={40} name="Engagement Rate" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Top Performing Posts Table */}
      <Card className="border border-slate-200 bg-white shadow-xs rounded-2xl overflow-hidden">
        <CardHeader className="p-5 border-b border-slate-50">
          <CardTitle>Top Performing Posts</CardTitle>
          <CardDescription>Recent published items ranked by clicks and reach</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/50 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="p-4">Post Message</th>
                  <th className="p-4">Channels</th>
                  <th className="p-4">Reach</th>
                  <th className="p-4">Clicks</th>
                  <th className="p-4">Eng. Rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs font-medium text-slate-700">
                <tr className="hover:bg-slate-50/50">
                  <td className="p-4 font-semibold max-w-xs truncate">
                    🚀 We are thrilled to announce the launch of BrandFlow! Streamline your social media planning...
                  </td>
                  <td className="p-4">
                    <span className="inline-flex gap-1">
                      <FacebookIcon className="h-3.5 w-3.5 text-blue-600" />
                      <LinkedinIcon className="h-3.5 w-3.5 text-indigo-600" />
                    </span>
                  </td>
                  <td className="p-4">12,450</td>
                  <td className="p-4">840</td>
                  <td className="p-4 text-accent font-bold">6.7%</td>
                </tr>
                <tr className="hover:bg-slate-50/50">
                  <td className="p-4 font-semibold max-w-xs truncate">
                    🎨 Need design inspiration? Our latest blog post covers 10 tips to create stunning visual...
                  </td>
                  <td className="p-4">
                    <span className="inline-flex gap-1">
                      <InstagramIcon className="h-3.5 w-3.5 text-pink-600" />
                    </span>
                  </td>
                  <td className="p-4">8,920</td>
                  <td className="p-4">610</td>
                  <td className="p-4 text-accent font-bold">6.8%</td>
                </tr>
                <tr className="hover:bg-slate-50/50">
                  <td className="p-4 font-semibold max-w-xs truncate">
                    ⚡️ Work smarter, not harder. Automation is key in 2026. Here&apos;s how we saved 12 hours...
                  </td>
                  <td className="p-4">
                    <span className="inline-flex gap-1">
                      <LinkedinIcon className="h-3.5 w-3.5 text-indigo-600" />
                    </span>
                  </td>
                  <td className="p-4">4,120</td>
                  <td className="p-4">210</td>
                  <td className="p-4 text-accent font-bold">5.1%</td>
                </tr>
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
