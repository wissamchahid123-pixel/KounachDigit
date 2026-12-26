import React, { useState } from 'react';
import { Lock, Mail, Phone, MapPin, User, Sparkles, Globe } from 'lucide-react';
import { KounachLogo } from './KounachLogo';
import type { Language, UserAccount } from '../types';
import { translations } from '../i18n/translations';
import {
  createDemoData,
  createEmptyStoreData,
  getStoreData,
  getUsers,
  saveSessionUser,
  saveStoreData,
  saveUsers,
} from '../services/storage';

interface AuthScreenProps {
  lang: Language;
  onChangeLang: (lang: Language) => void;
  onAuthenticated: (user: UserAccount) => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({
  lang,
  onChangeLang,
  onAuthenticated,
}) => {
  const t = translations[lang];
  const [mode, setMode] = useState<'login' | 'register' | 'recover'>('login');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [storeName, setStoreName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [pinCode, setPinCode] = useState('0000');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const users = getUsers();
    const found = users.find(
      (u) => u.identifier.toLowerCase() === identifier.trim().toLowerCase() && u.passwordHash === password
    );
    if (!found) {
      setError(lang === 'ar' ? 'بيانات الدخول غير صحيحة' : lang === 'fr' ? 'Identifiants incorrects' : 'Invalid credentials');
      return;
    }
    saveSessionUser(found);
    onAuthenticated(found);
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!identifier.trim() || !password.trim() || !storeName.trim()) {
      setError(lang === 'ar' ? 'يرجى ملء جميع الحقول الأساسية' : lang === 'fr' ? 'Veuillez remplir les champs requis' : 'Please fill required fields');
      return;
    }
    const users = getUsers();
    if (users.some((u) => u.identifier.toLowerCase() === identifier.trim().toLowerCase())) {
      setError(lang === 'ar' ? 'هذا الحساب مسجل مسبقاً' : lang === 'fr' ? 'Ce compte existe déjà' : 'Account already exists');
      return;
    }
    const storeId = `store_${Date.now()}`;
    const newUser: UserAccount = {
      id: `usr_${Date.now()}`,
      storeId,
      name: ownerName.trim() || 'Propriétaire',
      identifier: identifier.trim(),
      passwordHash: password,
      role: 'owner',
      pinCode: /^\d{4}$/.test(pinCode) ? pinCode : '0000',
      hideNetProfitForCashier: true,
      preferredLanguage: lang,
    };
    const emptyStore = createEmptyStoreData(storeId, storeName.trim(), phone.trim(), address.trim());
    saveStoreData(storeId, emptyStore);
    saveUsers([...users, newUser]);
    saveSessionUser(newUser);
    onAuthenticated(newUser);
  };

  const handleRecover = (e: React.FormEvent) => {
    e.preventDefault();
    setInfo(
      lang === 'ar'
        ? 'تم إرسال تعليمات استرجاع كلمة المرور إذا كان الحساب موجوداً.'
        : lang === 'fr'
        ? 'Instructions de réinitialisation envoyées si le compte existe.'
        : 'Password reset instructions sent if the account exists.'
    );
  };

  const handleDemoMode = () => {
    const demoStoreId = 'demo_store';
    const demoUser: UserAccount = {
      id: 'demo_owner',
      storeId: demoStoreId,
      name: 'Amine (Propriétaire)',
      identifier: 'demo@kounach.ma',
      passwordHash: 'demo',
      role: 'owner',
      pinCode: '1234',
      hideNetProfitForCashier: true,
      preferredLanguage: lang,
    };
    if (!getStoreData(demoStoreId)) {
      saveStoreData(demoStoreId, createDemoData(demoStoreId));
    }
    saveSessionUser(demoUser);
    onAuthenticated(demoUser);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-slate-100 flex flex-col justify-center items-center p-4">
      <div className="w-full max-w-md">
        {/* Language Switcher */}
        <div className="flex justify-center gap-2 mb-6">
          {(['ar', 'fr', 'en'] as Language[]).map((l) => (
            <button
              key={l}
              onClick={() => onChangeLang(l)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold flex items-center gap-1.5 transition ${
                lang === l
                  ? 'bg-teal-700 text-white shadow-sm'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Globe className="w-3.5 h-3.5" />
              {l === 'ar' ? 'الدارجة / العربية' : l === 'fr' ? 'Français' : 'English'}
            </button>
          ))}
        </div>

        <div className="bg-white rounded-3xl shadow-xl border border-slate-100 p-6 sm:p-8">
          <div className="flex flex-col items-center text-center mb-6">
            <KounachLogo className="w-14 h-14 shadow-md mb-3" />
            <h1 className="text-2xl font-bold text-slate-900">Kounach Digital</h1>
            <p className="text-sm text-slate-500 mt-1">{t.storeTagline}</p>
          </div>

          <h2 className="text-lg font-semibold text-slate-800 mb-4 text-center">
            {mode === 'login' ? t.loginTitle : mode === 'register' ? t.registerTitle : t.recoverTitle}
          </h2>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm text-center">
              {error}
            </div>
          )}
          {info && (
            <div className="mb-4 p-3 rounded-xl bg-teal-50 border border-teal-200 text-teal-700 text-sm text-center">
              {info}
            </div>
          )}

          {mode === 'login' && (
            <form onSubmit={handleLogin} className="space-y-3.5">
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute top-3.5 start-3.5" />
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder={t.identifierPlaceholder}
                  className="w-full ps-10 pe-4 py-3 rounded-xl border border-slate-200 focus:border-teal-600 focus:ring-2 focus:ring-teal-100 outline-none text-sm"
                />
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute top-3.5 start-3.5" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t.passwordPlaceholder}
                  className="w-full ps-10 pe-4 py-3 rounded-xl border border-slate-200 focus:border-teal-600 focus:ring-2 focus:ring-teal-100 outline-none text-sm"
                />
              </div>
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-semibold text-sm shadow-sm transition cursor-pointer"
              >
                {t.loginBtn}
              </button>
              <div className="flex items-center justify-between text-xs pt-1">
                <button type="button" onClick={() => setMode('recover')} className="text-slate-500 hover:text-teal-700">
                  {t.forgotPassword}
                </button>
                <button type="button" onClick={() => setMode('register')} className="text-teal-700 font-semibold hover:underline">
                  {t.switchToRegister}
                </button>
              </div>
            </form>
          )}

          {mode === 'register' && (
            <form onSubmit={handleRegister} className="space-y-3">
              <div className="relative">
                <Globe className="w-4 h-4 text-slate-400 absolute top-3.5 start-3.5" />
                <input
                  type="text"
                  required
                  value={storeName}
                  onChange={(e) => setStoreName(e.target.value)}
                  placeholder={t.storeNamePlaceholder}
                  className="w-full ps-10 pe-4 py-2.5 rounded-xl border border-slate-200 focus:border-teal-600 outline-none text-sm"
                />
              </div>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute top-3.5 start-3.5" />
                <input
                  type="text"
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                  placeholder={t.ownerNamePlaceholder}
                  className="w-full ps-10 pe-4 py-2.5 rounded-xl border border-slate-200 focus:border-teal-600 outline-none text-sm"
                />
              </div>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute top-3.5 start-3.5" />
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder={t.identifierPlaceholder}
                  className="w-full ps-10 pe-4 py-2.5 rounded-xl border border-slate-200 focus:border-teal-600 outline-none text-sm"
                />
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute top-3.5 start-3.5" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t.passwordPlaceholder}
                  className="w-full ps-10 pe-4 py-2.5 rounded-xl border border-slate-200 focus:border-teal-600 outline-none text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute top-3 start-3" />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder={t.phonePlaceholder}
                    className="w-full ps-9 pe-3 py-2.5 rounded-xl border border-slate-200 focus:border-teal-600 outline-none text-xs"
                  />
                </div>
                <input
                  type="text"
                  maxLength={4}
                  value={pinCode}
                  onChange={(e) => setPinCode(e.target.value.replace(/\D/g, ''))}
                  placeholder={t.pinPlaceholder}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:border-teal-600 outline-none text-xs"
                />
              </div>
              <div className="relative">
                <MapPin className="w-4 h-4 text-slate-400 absolute top-3 start-3.5" />
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder={t.addressPlaceholder}
                  className="w-full ps-10 pe-4 py-2.5 rounded-xl border border-slate-200 focus:border-teal-600 outline-none text-sm"
                />
              </div>
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-semibold text-sm shadow-sm transition cursor-pointer"
              >
                {t.registerBtn}
              </button>
              <div className="text-center pt-1">
                <button type="button" onClick={() => setMode('login')} className="text-xs text-teal-700 font-semibold hover:underline">
                  {t.switchToLogin}
                </button>
              </div>
            </form>
          )}

          {mode === 'recover' && (
            <form onSubmit={handleRecover} className="space-y-3.5">
              <input
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder={t.identifierPlaceholder}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:border-teal-600 outline-none text-sm"
              />
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-semibold text-sm transition cursor-pointer"
              >
                {t.recoverBtn}
              </button>
              <div className="text-center">
                <button type="button" onClick={() => setMode('login')} className="text-xs text-teal-700 font-semibold hover:underline">
                  {t.switchToLogin}
                </button>
              </div>
            </form>
          )}

          <div className="mt-6 pt-5 border-t border-slate-100">
            <button
              type="button"
              onClick={handleDemoMode}
              className="w-full py-2.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 font-medium text-xs flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              {t.demoModeBtn}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
