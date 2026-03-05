import { useState, useMemo } from 'react';
import { usePasswordStore } from './hooks/usePasswordStore';
import { MasterPasswordScreen } from './components/MasterPasswordScreen';
import { PasswordEntryCard } from './components/PasswordEntry';
import { AddPasswordModal } from './components/AddPasswordModal';
import { PasswordGenerator } from './components/PasswordGenerator';
import { PasswordEntry } from './types';
import { cn } from './utils/cn';

type Tab = 'passwords' | 'generator';

function App() {
  const {
    passwords,
    isUnlocked,
    isInitialized,
    initialize,
    unlock,
    lock,
    addPassword,
    updatePassword,
    deletePassword,
    resetVault,
  } = usePasswordStore();

  const [activeTab, setActiveTab] = useState<Tab>('passwords');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editEntry, setEditEntry] = useState<PasswordEntry | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);

  const categories = useMemo(() => {
    const cats = new Set(passwords.map(p => p.category));
    return ['All', ...Array.from(cats)];
  }, [passwords]);

  const filteredPasswords = useMemo(() => {
    return passwords.filter(p => {
      const matchesSearch = 
        p.website.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.notes.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = selectedCategory === 'All' || p.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [passwords, searchQuery, selectedCategory]);

  const stats = useMemo(() => {
    return {
      total: passwords.length,
      categories: new Set(passwords.map(p => p.category)).size,
      recentlyAdded: passwords.filter(p => Date.now() - p.createdAt < 7 * 24 * 60 * 60 * 1000).length,
    };
  }, [passwords]);

  const handleSavePassword = async (entry: Omit<PasswordEntry, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (editEntry) {
      await updatePassword(editEntry.id, entry);
    } else {
      await addPassword(entry);
    }
    setEditEntry(null);
  };

  const handleEditPassword = (entry: PasswordEntry) => {
    setEditEntry(entry);
    setShowAddModal(true);
  };

  const handleDeletePassword = async (id: string) => {
    await deletePassword(id);
    setShowDeleteConfirm(null);
  };

  // Show login/setup screen if not unlocked
  if (!isUnlocked) {
    return (
      <MasterPasswordScreen
        isInitialized={isInitialized}
        onInitialize={initialize}
        onUnlock={unlock}
        onReset={resetVault}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <header className="bg-slate-900/80 backdrop-blur-sm border-b border-slate-700 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-xl flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <h1 className="text-xl font-bold text-white">SecureVault</h1>
            </div>

            {/* Navigation Tabs */}
            <nav className="flex items-center gap-1 bg-slate-800 rounded-lg p-1">
              <button
                onClick={() => setActiveTab('passwords')}
                className={cn(
                  "px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2",
                  activeTab === 'passwords'
                    ? "bg-cyan-500 text-white"
                    : "text-slate-400 hover:text-white hover:bg-slate-700"
                )}
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                </svg>
                Passwords
              </button>
              <button
                onClick={() => setActiveTab('generator')}
                className={cn(
                  "px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2",
                  activeTab === 'generator'
                    ? "bg-cyan-500 text-white"
                    : "text-slate-400 hover:text-white hover:bg-slate-700"
                )}
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                Generator
              </button>
            </nav>

            {/* Lock Button */}
            <button
              onClick={lock}
              className="flex items-center gap-2 px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-slate-300 hover:text-white transition-colors"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
              Lock
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'passwords' ? (
          <>
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
              <div className="bg-slate-800/50 rounded-xl border border-slate-700 p-4 flex items-center gap-4">
                <div className="w-12 h-12 rounded-lg bg-cyan-500/20 flex items-center justify-center">
                  <svg className="w-6 h-6 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                  </svg>
                </div>
                <div>
                  <p className="text-slate-400 text-sm">Total Passwords</p>
                  <p className="text-2xl font-bold text-white">{stats.total}</p>
                </div>
              </div>
              <div className="bg-slate-800/50 rounded-xl border border-slate-700 p-4 flex items-center gap-4">
                <div className="w-12 h-12 rounded-lg bg-purple-500/20 flex items-center justify-center">
                  <svg className="w-6 h-6 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                  </svg>
                </div>
                <div>
                  <p className="text-slate-400 text-sm">Categories</p>
                  <p className="text-2xl font-bold text-white">{stats.categories}</p>
                </div>
              </div>
              <div className="bg-slate-800/50 rounded-xl border border-slate-700 p-4 flex items-center gap-4">
                <div className="w-12 h-12 rounded-lg bg-green-500/20 flex items-center justify-center">
                  <svg className="w-6 h-6 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div>
                  <p className="text-slate-400 text-sm">Added This Week</p>
                  <p className="text-2xl font-bold text-white">{stats.recentlyAdded}</p>
                </div>
              </div>
            </div>

            {/* Search and Filter Bar */}
            <div className="flex flex-col sm:flex-row gap-4 mb-6">
              {/* Search */}
              <div className="flex-1 relative">
                <svg className="w-5 h-5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search passwords..."
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg pl-10 pr-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 transition-colors"
                />
              </div>

              {/* Category Filter */}
              <div className="flex gap-2 overflow-x-auto pb-2 sm:pb-0">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={cn(
                      "px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors",
                      selectedCategory === cat
                        ? "bg-cyan-500 text-white"
                        : "bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700"
                    )}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Add Button */}
              <button
                onClick={() => {
                  setEditEntry(null);
                  setShowAddModal(true);
                }}
                className="bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white font-semibold px-6 py-3 rounded-lg transition-all flex items-center gap-2 whitespace-nowrap"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                Add Password
              </button>
            </div>

            {/* Password List */}
            {filteredPasswords.length === 0 ? (
              <div className="text-center py-16">
                <div className="w-20 h-20 mx-auto bg-slate-800 rounded-full flex items-center justify-center mb-4">
                  <svg className="w-10 h-10 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                  </svg>
                </div>
                <h3 className="text-xl font-semibold text-white mb-2">
                  {passwords.length === 0 ? 'No passwords yet' : 'No matching passwords'}
                </h3>
                <p className="text-slate-400 mb-6">
                  {passwords.length === 0 
                    ? 'Add your first password to get started'
                    : 'Try adjusting your search or filter'
                  }
                </p>
                {passwords.length === 0 && (
                  <button
                    onClick={() => setShowAddModal(true)}
                    className="bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white font-semibold px-6 py-3 rounded-lg transition-all inline-flex items-center gap-2"
                  >
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                    </svg>
                    Add Your First Password
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                {filteredPasswords.map((entry) => (
                  <div key={entry.id} className="relative">
                    <PasswordEntryCard
                      entry={entry}
                      onEdit={handleEditPassword}
                      onDelete={(id) => setShowDeleteConfirm(id)}
                    />
                    
                    {/* Delete Confirmation */}
                    {showDeleteConfirm === entry.id && (
                      <div className="absolute inset-0 bg-slate-900/95 backdrop-blur-sm rounded-xl flex items-center justify-center z-10">
                        <div className="text-center p-4">
                          <p className="text-white mb-4">Delete this password?</p>
                          <div className="flex gap-2 justify-center">
                            <button
                              onClick={() => setShowDeleteConfirm(null)}
                              className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors"
                            >
                              Cancel
                            </button>
                            <button
                              onClick={() => handleDeletePassword(entry.id)}
                              className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </>
        ) : (
          /* Generator Tab */
          <div className="max-w-2xl mx-auto">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-white mb-2">Password Generator</h2>
              <p className="text-slate-400">Generate secure, random passwords with custom options</p>
            </div>
            <PasswordGenerator />

            {/* Security Tips */}
            <div className="mt-8 bg-slate-800/50 rounded-xl border border-slate-700 p-6">
              <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                <svg className="w-5 h-5 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Password Security Tips
              </h3>
              <ul className="space-y-3 text-slate-300 text-sm">
                <li className="flex items-start gap-2">
                  <svg className="w-5 h-5 text-green-400 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  Use at least 12 characters for important accounts
                </li>
                <li className="flex items-start gap-2">
                  <svg className="w-5 h-5 text-green-400 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  Include a mix of uppercase, lowercase, numbers, and symbols
                </li>
                <li className="flex items-start gap-2">
                  <svg className="w-5 h-5 text-green-400 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  Never reuse passwords across different accounts
                </li>
                <li className="flex items-start gap-2">
                  <svg className="w-5 h-5 text-green-400 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  Avoid personal information like birthdays or names
                </li>
                <li className="flex items-start gap-2">
                  <svg className="w-5 h-5 text-green-400 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  Enable two-factor authentication when available
                </li>
              </ul>
            </div>
          </div>
        )}
      </main>

      {/* Add/Edit Modal */}
      <AddPasswordModal
        isOpen={showAddModal}
        onClose={() => {
          setShowAddModal(false);
          setEditEntry(null);
        }}
        onSave={handleSavePassword}
        editEntry={editEntry}
      />
    </div>
  );
}

export default App;
