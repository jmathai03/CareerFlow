import { useEffect, useState } from "react";
import axios from "axios";

type JobApplication = {
  id: number;
  company: string;
  role: string;
  status: string;
  referral: boolean;
  appliedDate: string;
  notes: string;
};

type Dashboard = {
  total: number;
  applied: number;
  interview: number;
  offer: number;
  rejected: number;
  referrals: number;
};

const API_URL = "http://localhost:5187";

function App() {
  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [dashboard, setDashboard] = useState<Dashboard | null>(null);
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    refreshData();
  }, []);

  const refreshData = async () => {
    const appsResponse = await axios.get(`${API_URL}/api/applications`);
    const dashboardResponse = await axios.get(`${API_URL}/api/dashboard`);
    setApplications(appsResponse.data);
    setDashboard(dashboardResponse.data);
  };

  const addApplication = async () => {
    if (!company.trim() || !role.trim()) return;

    await axios.post(`${API_URL}/api/applications`, {
      company,
      role,
      status: "Applied",
      referral: false,
      appliedDate: new Date().toISOString(),
      notes,
    });

    setCompany("");
    setRole("");
    setNotes("");
    refreshData();
  };

  const updateStatus = async (app: JobApplication, status: string) => {
    await axios.put(`${API_URL}/api/applications/${app.id}`, { ...app, status });
    refreshData();
  };

  const toggleReferral = async (app: JobApplication) => {
    await axios.put(`${API_URL}/api/applications/${app.id}`, {
      ...app,
      referral: !app.referral,
    });
    refreshData();
  };

  const deleteApplication = async (id: number) => {
    await axios.delete(`${API_URL}/api/applications/${id}`);
    refreshData();
  };

  const filteredApplications = applications.filter((app) => {
    const matchesSearch =
      app.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.role.toLowerCase().includes(searchTerm.toLowerCase());
  
    const matchesStatus =
      statusFilter === "All" || app.status === statusFilter;
  
    return matchesSearch && matchesStatus;
  });

  return (
    <main className="min-h-screen bg-zinc-950 text-white px-6 py-10">
      <section className="mx-auto max-w-6xl">
        <div className="mb-8">
          <p className="text-sm uppercase tracking-widest text-blue-400">
            Full-stack application tracker
          </p>
          <h1 className="mt-2 text-5xl font-bold tracking-tight">CareerFlow</h1>
          <p className="mt-3 text-zinc-400">
            Track job applications, referrals, interview stages, and outcomes in one dashboard.
          </p>
        </div>

        {dashboard && (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-6">
            {Object.entries(dashboard).map(([key, value]) => (
              <div key={key} className="rounded-2xl bg-zinc-900 p-5 shadow-lg ring-1 ring-white/10">
                <p className="text-sm capitalize text-zinc-400">{key}</p>
                <p className="mt-2 text-3xl font-bold">{value}</p>
              </div>
            ))}
          </div>
        )}

        <div className="mt-8 rounded-2xl bg-zinc-900 p-6 shadow-lg ring-1 ring-white/10">
          <h2 className="text-xl font-semibold">Add Application</h2>

          <div className="mt-4 grid gap-3 md:grid-cols-3">
            <input
              className="rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-white outline-none focus:border-blue-500"
              placeholder="Company"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
            />

            <input
              className="rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-white outline-none focus:border-blue-500"
              placeholder="Role"
              value={role}
              onChange={(e) => setRole(e.target.value)}
            />

            <button
              onClick={addApplication}
              className="rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-500"
            >
              Add Application
            </button>
          </div>

          <textarea
            className="mt-3 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-white outline-none focus:border-blue-500"
            placeholder="Notes, referral contact, interview details, etc."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>

        <div className="mt-8 flex flex-col gap-3 md:flex-row">
  <input
    className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-white outline-none focus:border-blue-500"
    placeholder="Search by company or role..."
    value={searchTerm}
    onChange={(e) => setSearchTerm(e.target.value)}
  />

  <select
    className="rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-white"
    value={statusFilter}
    onChange={(e) => setStatusFilter(e.target.value)}
  >
    <option>All</option>
    <option>Applied</option>
    <option>Interview</option>
    <option>Offer</option>
    <option>Rejected</option>
  </select>
</div>

        <div className="mt-8 space-y-4">
        {filteredApplications.map((app) => (
            <div key={app.id} className="rounded-2xl bg-zinc-900 p-6 shadow-lg ring-1 ring-white/10">
              <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                <div>
                  <h2 className="text-2xl font-bold">{app.company}</h2>
                  <p className="mt-1 text-zinc-300">{app.role}</p>
                  <p className="mt-2 text-sm text-zinc-500">
                    Applied: {new Date(app.appliedDate).toLocaleDateString()}
                  </p>
                  {app.notes && <p className="mt-3 text-zinc-400">{app.notes}</p>}
                </div>

                <div className="flex flex-wrap gap-2">
                  <select
                    className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-white"
                    value={app.status}
                    onChange={(e) => updateStatus(app, e.target.value)}
                  >
                    <option>Applied</option>
                    <option>Interview</option>
                    <option>Offer</option>
                    <option>Rejected</option>
                  </select>

                  <button
                    onClick={() => toggleReferral(app)}
                    className="rounded-lg bg-zinc-800 px-3 py-2 hover:bg-zinc-700"
                  >
                    Referral: {app.referral ? "Yes" : "No"}
                  </button>

                  <button
                    onClick={() => deleteApplication(app.id)}
                    className="rounded-lg bg-red-600/80 px-3 py-2 hover:bg-red-600"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}

export default App;