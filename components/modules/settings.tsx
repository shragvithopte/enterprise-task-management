"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Settings as SettingsIcon,
  Moon,
  Sun,
  Bell,
  Shield,
  Palette,
  Globe,
  Database,
  Lock,
  Mail,
  Smartphone,
  Monitor,
  Save,
  RefreshCw,
} from "lucide-react";
import { useSettingsStore } from "@/lib/stores";
import { usePermission } from "@/lib/hooks";

interface SettingsSection {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  permission?: string;
}

const settingsSections: SettingsSection[] = [
  { id: "appearance", label: "Appearance", icon: Palette },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "privacy", label: "Privacy & Security", icon: Shield },
  { id: "language", label: "Language & Region", icon: Globe },
  { id: "system", label: "System", icon: Database, permission: "settings:system" },
];

export function SettingsModule() {
  const [activeSection, setActiveSection] = useState("appearance");
  const [saved, setSaved] = useState(false);
  const { settings, updateSettings } = useSettingsStore();
  const canAccessSystem = usePermission("settings:system");

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const filteredSections = settingsSections.filter(
    (section) => !section.permission || (section.permission === "settings:system" && canAccessSystem)
  );

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white" style={{ fontFamily: "Syne, sans-serif" }}>
            Settings
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage your preferences and configuration
          </p>
        </div>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleSave}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
            saved
              ? "bg-green-500/20 text-green-400"
              : "gradient-bg text-white"
          }`}
        >
          {saved ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              Saved
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              Save Changes
            </>
          )}
        </motion.button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar Navigation */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="glass rounded-2xl p-4"
        >
          <nav className="space-y-1">
            {filteredSections.map((section) => {
              const Icon = section.icon;
              return (
                <motion.button
                  key={section.id}
                  whileHover={{ x: 4 }}
                  onClick={() => setActiveSection(section.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-all ${
                    activeSection === section.id
                      ? "bg-primary/20 text-primary"
                      : "text-white hover:bg-white/5"
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="font-medium">{section.label}</span>
                </motion.button>
              );
            })}
          </nav>
        </motion.div>

        {/* Settings Content */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-3 glass rounded-2xl p-6"
        >
          {activeSection === "appearance" && (
            <AppearanceSettings settings={settings} updateSettings={updateSettings} />
          )}
          {activeSection === "notifications" && (
            <NotificationSettings settings={settings} updateSettings={updateSettings} />
          )}
          {activeSection === "privacy" && (
            <PrivacySettings settings={settings} updateSettings={updateSettings} />
          )}
          {activeSection === "language" && (
            <LanguageSettings settings={settings} updateSettings={updateSettings} />
          )}
          {activeSection === "system" && canAccessSystem && (
            <SystemSettings settings={settings} updateSettings={updateSettings} />
          )}
        </motion.div>
      </div>
    </div>
  );
}

interface SettingsProps {
  settings: ReturnType<typeof useSettingsStore>["settings"];
  updateSettings: ReturnType<typeof useSettingsStore>["updateSettings"];
}

function AppearanceSettings({ settings, updateSettings }: SettingsProps) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-white mb-1">Appearance</h2>
        <p className="text-muted-foreground text-sm">
          Customize how the application looks and feels
        </p>
      </div>

      {/* Theme Selection */}
      <div className="space-y-4">
        <label className="block text-sm font-medium text-white">Theme</label>
        <div className="grid grid-cols-3 gap-4">
          {(["light", "dark", "system"] as const).map((theme) => (
            <motion.button
              key={theme}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => updateSettings({ theme })}
              className={`p-4 rounded-xl border-2 transition-all ${
                settings.theme === theme
                  ? "border-primary bg-primary/10"
                  : "border-white/10 bg-white/5 hover:border-white/20"
              }`}
            >
              <div className="flex flex-col items-center gap-2">
                {theme === "light" && <Sun className="w-6 h-6 text-yellow-400" />}
                {theme === "dark" && <Moon className="w-6 h-6 text-indigo-400" />}
                {theme === "system" && <Monitor className="w-6 h-6 text-cyan-400" />}
                <span className="text-sm text-white capitalize">{theme}</span>
              </div>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Accent Color */}
      <div className="space-y-4">
        <label className="block text-sm font-medium text-white">Accent Color</label>
        <div className="flex gap-3">
          {["#a855f7", "#06b6d4", "#6366f1", "#22c55e", "#f59e0b", "#ef4444"].map((color) => (
            <motion.button
              key={color}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => updateSettings({ accentColor: color })}
              className={`w-10 h-10 rounded-full transition-all ${
                settings.accentColor === color
                  ? "ring-2 ring-white ring-offset-2 ring-offset-black"
                  : ""
              }`}
              style={{ backgroundColor: color }}
            />
          ))}
        </div>
      </div>

      {/* Sidebar Collapsed */}
      <div className="flex items-center justify-between p-4 rounded-xl bg-white/5">
        <div>
          <p className="font-medium text-white">Compact Sidebar</p>
          <p className="text-sm text-muted-foreground">
            Show only icons in the sidebar
          </p>
        </div>
        <ToggleSwitch
          checked={settings.sidebarCollapsed}
          onChange={(checked) => updateSettings({ sidebarCollapsed: checked })}
        />
      </div>

      {/* Animations */}
      <div className="flex items-center justify-between p-4 rounded-xl bg-white/5">
        <div>
          <p className="font-medium text-white">Animations</p>
          <p className="text-sm text-muted-foreground">
            Enable smooth transitions and animations
          </p>
        </div>
        <ToggleSwitch
          checked={settings.animations}
          onChange={(checked) => updateSettings({ animations: checked })}
        />
      </div>
    </div>
  );
}

function NotificationSettings({ settings, updateSettings }: SettingsProps) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-white mb-1">Notifications</h2>
        <p className="text-muted-foreground text-sm">
          Configure how and when you receive notifications
        </p>
      </div>

      {/* Email Notifications */}
      <div className="flex items-center justify-between p-4 rounded-xl bg-white/5">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
            <Mail className="w-5 h-5 text-primary" />
          </div>
          <div>
            <p className="font-medium text-white">Email Notifications</p>
            <p className="text-sm text-muted-foreground">
              Receive updates via email
            </p>
          </div>
        </div>
        <ToggleSwitch
          checked={settings.emailNotifications}
          onChange={(checked) => updateSettings({ emailNotifications: checked })}
        />
      </div>

      {/* Push Notifications */}
      <div className="flex items-center justify-between p-4 rounded-xl bg-white/5">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-cyan-500/20 flex items-center justify-center">
            <Smartphone className="w-5 h-5 text-cyan-400" />
          </div>
          <div>
            <p className="font-medium text-white">Push Notifications</p>
            <p className="text-sm text-muted-foreground">
              Receive browser push notifications
            </p>
          </div>
        </div>
        <ToggleSwitch
          checked={settings.pushNotifications}
          onChange={(checked) => updateSettings({ pushNotifications: checked })}
        />
      </div>

      {/* Desktop Notifications */}
      <div className="flex items-center justify-between p-4 rounded-xl bg-white/5">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-indigo-500/20 flex items-center justify-center">
            <Monitor className="w-5 h-5 text-indigo-400" />
          </div>
          <div>
            <p className="font-medium text-white">Desktop Notifications</p>
            <p className="text-sm text-muted-foreground">
              Show desktop notification alerts
            </p>
          </div>
        </div>
        <ToggleSwitch
          checked={settings.desktopNotifications}
          onChange={(checked) => updateSettings({ desktopNotifications: checked })}
        />
      </div>

      {/* Sound */}
      <div className="flex items-center justify-between p-4 rounded-xl bg-white/5">
        <div>
          <p className="font-medium text-white">Sound</p>
          <p className="text-sm text-muted-foreground">
            Play sound for notifications
          </p>
        </div>
        <ToggleSwitch
          checked={settings.soundEnabled}
          onChange={(checked) => updateSettings({ soundEnabled: checked })}
        />
      </div>
    </div>
  );
}

function PrivacySettings({ settings, updateSettings }: SettingsProps) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-white mb-1">Privacy & Security</h2>
        <p className="text-muted-foreground text-sm">
          Manage your privacy and security preferences
        </p>
      </div>

      {/* Two Factor Auth */}
      <div className="flex items-center justify-between p-4 rounded-xl bg-white/5">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-green-500/20 flex items-center justify-center">
            <Shield className="w-5 h-5 text-green-400" />
          </div>
          <div>
            <p className="font-medium text-white">Two-Factor Authentication</p>
            <p className="text-sm text-muted-foreground">
              Add an extra layer of security
            </p>
          </div>
        </div>
        <ToggleSwitch
          checked={settings.twoFactorEnabled}
          onChange={(checked) => updateSettings({ twoFactorEnabled: checked })}
        />
      </div>

      {/* Session Timeout */}
      <div className="space-y-4">
        <label className="block text-sm font-medium text-white">Session Timeout</label>
        <select
          value={settings.sessionTimeout}
          onChange={(e) => updateSettings({ sessionTimeout: parseInt(e.target.value) })}
          className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-primary"
        >
          <option value={15}>15 minutes</option>
          <option value={30}>30 minutes</option>
          <option value={60}>1 hour</option>
          <option value={120}>2 hours</option>
          <option value={480}>8 hours</option>
        </select>
      </div>

      {/* Activity Log */}
      <div className="flex items-center justify-between p-4 rounded-xl bg-white/5">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-yellow-500/20 flex items-center justify-center">
            <Lock className="w-5 h-5 text-yellow-400" />
          </div>
          <div>
            <p className="font-medium text-white">Activity Logging</p>
            <p className="text-sm text-muted-foreground">
              Keep track of account activities
            </p>
          </div>
        </div>
        <ToggleSwitch
          checked={settings.activityLogging}
          onChange={(checked) => updateSettings({ activityLogging: checked })}
        />
      </div>
    </div>
  );
}

function LanguageSettings({ settings, updateSettings }: SettingsProps) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-white mb-1">Language & Region</h2>
        <p className="text-muted-foreground text-sm">
          Set your preferred language and regional formats
        </p>
      </div>

      {/* Language */}
      <div className="space-y-4">
        <label className="block text-sm font-medium text-white">Language</label>
        <select
          value={settings.language}
          onChange={(e) => updateSettings({ language: e.target.value })}
          className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-primary"
        >
          <option value="en">English</option>
          <option value="es">Spanish</option>
          <option value="fr">French</option>
          <option value="de">German</option>
          <option value="ja">Japanese</option>
          <option value="zh">Chinese</option>
        </select>
      </div>

      {/* Timezone */}
      <div className="space-y-4">
        <label className="block text-sm font-medium text-white">Timezone</label>
        <select
          value={settings.timezone}
          onChange={(e) => updateSettings({ timezone: e.target.value })}
          className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-primary"
        >
          <option value="America/New_York">Eastern Time (ET)</option>
          <option value="America/Chicago">Central Time (CT)</option>
          <option value="America/Denver">Mountain Time (MT)</option>
          <option value="America/Los_Angeles">Pacific Time (PT)</option>
          <option value="Europe/London">London (GMT)</option>
          <option value="Europe/Paris">Paris (CET)</option>
          <option value="Asia/Tokyo">Tokyo (JST)</option>
        </select>
      </div>

      {/* Date Format */}
      <div className="space-y-4">
        <label className="block text-sm font-medium text-white">Date Format</label>
        <select
          value={settings.dateFormat}
          onChange={(e) => updateSettings({ dateFormat: e.target.value })}
          className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-primary"
        >
          <option value="MM/DD/YYYY">MM/DD/YYYY</option>
          <option value="DD/MM/YYYY">DD/MM/YYYY</option>
          <option value="YYYY-MM-DD">YYYY-MM-DD</option>
        </select>
      </div>
    </div>
  );
}

function SystemSettings({ settings, updateSettings }: SettingsProps) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-white mb-1">System Settings</h2>
        <p className="text-muted-foreground text-sm">
          Advanced system configuration (Admin only)
        </p>
      </div>

      {/* Auto-backup */}
      <div className="flex items-center justify-between p-4 rounded-xl bg-white/5">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
            <Database className="w-5 h-5 text-primary" />
          </div>
          <div>
            <p className="font-medium text-white">Automatic Backups</p>
            <p className="text-sm text-muted-foreground">
              Automatically backup system data
            </p>
          </div>
        </div>
        <ToggleSwitch
          checked={settings.autoBackup}
          onChange={(checked) => updateSettings({ autoBackup: checked })}
        />
      </div>

      {/* Debug Mode */}
      <div className="flex items-center justify-between p-4 rounded-xl bg-white/5">
        <div>
          <p className="font-medium text-white">Debug Mode</p>
          <p className="text-sm text-muted-foreground">
            Enable detailed logging for debugging
          </p>
        </div>
        <ToggleSwitch
          checked={settings.debugMode}
          onChange={(checked) => updateSettings({ debugMode: checked })}
        />
      </div>

      {/* Maintenance Mode */}
      <div className="flex items-center justify-between p-4 rounded-xl bg-white/5">
        <div>
          <p className="font-medium text-white">Maintenance Mode</p>
          <p className="text-sm text-muted-foreground">
            Put the system in maintenance mode
          </p>
        </div>
        <ToggleSwitch
          checked={settings.maintenanceMode}
          onChange={(checked) => updateSettings({ maintenanceMode: checked })}
        />
      </div>

      {/* API Rate Limit */}
      <div className="space-y-4">
        <label className="block text-sm font-medium text-white">API Rate Limit (requests/min)</label>
        <input
          type="number"
          value={settings.apiRateLimit}
          onChange={(e) => updateSettings({ apiRateLimit: parseInt(e.target.value) })}
          className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-primary"
        />
      </div>
    </div>
  );
}

function ToggleSwitch({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <motion.button
      whileTap={{ scale: 0.95 }}
      onClick={() => onChange(!checked)}
      className={`relative w-12 h-6 rounded-full transition-colors ${
        checked ? "bg-primary" : "bg-white/20"
      }`}
    >
      <motion.div
        animate={{ x: checked ? 24 : 2 }}
        transition={{ type: "spring", stiffness: 500, damping: 30 }}
        className="absolute top-1 w-4 h-4 rounded-full bg-white"
      />
    </motion.button>
  );
}
