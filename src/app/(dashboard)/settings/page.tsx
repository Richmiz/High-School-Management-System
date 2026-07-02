"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Bell,
  Globe,
  Palette,
  Shield,
  School,
  Save,
  Check,
} from "lucide-react";

type Settings = {
  schoolName: string;
  academicYear: string;
  currentTerm: string;
  currency: string;
  language: string;
  emailNotifications: boolean;
  paymentAlerts: boolean;
  attendanceAlerts: boolean;
  resultAlerts: boolean;
  theme: "light" | "system";
};

const defaultSettings: Settings = {
  schoolName: "In Christ is Life Prep School",
  academicYear: "2025/2026",
  currentTerm: "Term 1",
  currency: "GH₵",
  language: "English",
  emailNotifications: true,
  paymentAlerts: true,
  attendanceAlerts: true,
  resultAlerts: false,
  theme: "light",
};

const SettingsPage = () => {
  const [settings, setSettings] = useState<Settings>(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("school-settings");
      return saved ? { ...defaultSettings, ...JSON.parse(saved) } : defaultSettings;
    }
    return defaultSettings;
  });
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    localStorage.setItem("school-settings", JSON.stringify(settings));
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const Section = ({
    title,
    icon,
    children,
  }: {
    title: string;
    icon: React.ReactNode;
    children: React.ReactNode;
  }) => (
    <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
      <div className="px-5 py-4 bg-gray-50/50 border-b border-gray-100 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
          {icon}
        </div>
        <h2 className="font-bold text-gray-800 text-sm">{title}</h2>
      </div>
      <div className="p-5 space-y-4">{children}</div>
    </div>
  );

  const Toggle = ({
    label,
    description,
    checked,
    onChange,
  }: {
    label: string;
    description: string;
    checked: boolean;
    onChange: (val: boolean) => void;
  }) => (
    <div className="flex items-center justify-between py-1.5">
      <div>
        <p className="text-sm font-medium text-gray-700">{label}</p>
        <p className="text-xs text-gray-400">{description}</p>
      </div>
      <button
        onClick={() => onChange(!checked)}
        className={`relative rounded-full transition-colors ${
          checked ? "bg-blue-600" : "bg-gray-200"
        }`}
        style={{ width: 40, height: 22 }}
      >
        <span
          className={`absolute top-0.5 w-[18px] h-[18px] rounded-full bg-white shadow-sm transition-transform ${
            checked ? "translate-x-[20px]" : "translate-x-0.5"
          }`}
        />
      </button>
    </div>
  );

  return (
    <div className="flex-1 p-4 flex flex-col gap-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="flex items-center w-8 h-8 justify-center bg-white rounded-full hover:bg-gray-100 transition-colors border border-gray-200"
          >
            <ArrowLeft className="w-4 h-4 text-gray-600" />
          </Link>
          <div>
            <h1 className="text-lg font-bold text-gray-800">Settings</h1>
            <p className="text-xs text-gray-400">
              Configure your school management preferences
            </p>
          </div>
        </div>
        <button
          onClick={handleSave}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all shadow-sm ${
            saved
              ? "bg-emerald-500 text-white"
              : "bg-blue-600 text-white hover:bg-blue-700"
          }`}
        >
          {saved ? (
            <>
              <Check className="w-4 h-4" />
              Saved
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              Save Changes
            </>
          )}
        </button>
      </div>

      {/* Two-column grid layout using full width */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Left column */}
        <div className="space-y-5">
          <Section title="School Information" icon={<School className="w-4 h-4" />}>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1.5">
                  School Name
                </label>
                <input
                  type="text"
                  value={settings.schoolName}
                  onChange={(e) =>
                    setSettings({ ...settings, schoolName: e.target.value })
                  }
                  className="w-full px-3 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1.5">
                    Academic Year
                  </label>
                  <select
                    value={settings.academicYear}
                    onChange={(e) =>
                      setSettings({ ...settings, academicYear: e.target.value })
                    }
                    className="w-full px-3 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                  >
                    <option value="2024/2025">2024/2025</option>
                    <option value="2025/2026">2025/2026</option>
                    <option value="2026/2027">2026/2027</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1.5">
                    Current Term
                  </label>
                  <select
                    value={settings.currentTerm}
                    onChange={(e) =>
                      setSettings({ ...settings, currentTerm: e.target.value })
                    }
                    className="w-full px-3 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                  >
                    <option value="Term 1">Term 1</option>
                    <option value="Term 2">Term 2</option>
                    <option value="Term 3">Term 3</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1.5">
                  Currency
                </label>
                <select
                  value={settings.currency}
                  onChange={(e) =>
                    setSettings({ ...settings, currency: e.target.value })
                  }
                  className="w-full px-3 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                >
                  <option value="GH₵">GH₵ (Ghana Cedi)</option>
                  <option value="$">$ (US Dollar)</option>
                  <option value="£">£ (Pound Sterling)</option>
                  <option value="€">€ (Euro)</option>
                </select>
              </div>
            </div>
          </Section>

          <Section title="Regional" icon={<Globe className="w-4 h-4" />}>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-1.5">
                Language
              </label>
              <select
                value={settings.language}
                onChange={(e) =>
                  setSettings({ ...settings, language: e.target.value })
                }
                className="w-full px-3 py-2.5 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
              >
                <option value="English">English</option>
                <option value="French">French</option>
                <option value="Twi">Twi</option>
              </select>
            </div>
          </Section>

          <Section title="Appearance" icon={<Palette className="w-4 h-4" />}>
            <div>
              <label className="block text-xs font-medium text-gray-500 mb-2">
                Theme
              </label>
              <div className="flex gap-3">
                {(["light", "system"] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => setSettings({ ...settings, theme: t })}
                    className={`px-4 py-2.5 rounded-lg border text-sm font-medium capitalize transition-all ${
                      settings.theme === t
                        ? "bg-blue-600 text-white border-blue-600"
                        : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          </Section>
        </div>

        {/* Right column */}
        <div className="space-y-5">
          <Section title="Notifications" icon={<Bell className="w-4 h-4" />}>
            <Toggle
              label="Email Notifications"
              description="Receive email updates about important events"
              checked={settings.emailNotifications}
              onChange={(val) =>
                setSettings({ ...settings, emailNotifications: val })
              }
            />
            <Toggle
              label="Payment Alerts"
              description="Get notified when payments are received or overdue"
              checked={settings.paymentAlerts}
              onChange={(val) =>
                setSettings({ ...settings, paymentAlerts: val })
              }
            />
            <Toggle
              label="Attendance Alerts"
              description="Notify parents when students are absent"
              checked={settings.attendanceAlerts}
              onChange={(val) =>
                setSettings({ ...settings, attendanceAlerts: val })
              }
            />
            <Toggle
              label="Result Notifications"
              description="Send results to parents when published"
              checked={settings.resultAlerts}
              onChange={(val) =>
                setSettings({ ...settings, resultAlerts: val })
              }
            />
          </Section>

          <Section title="Security" icon={<Shield className="w-4 h-4" />}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-700">
                  Password & Authentication
                </p>
                <p className="text-xs text-gray-400">
                  Managed through your Clerk account
                </p>
              </div>
              <a
                href="/profile"
                className="text-xs font-semibold text-blue-600 hover:underline"
              >
                Go to Profile
              </a>
            </div>
          </Section>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
