import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  BriefcaseBusiness,
  CalendarDays,
  Camera,
  CheckCircle2,
  Clock3,
  Image,
  KeyRound,
  Mail,
  Phone,
  RefreshCw,
  ShieldCheck,
  UserRound,
  Video,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { authService } from '../../services/authService';
import PageHeader from '../../components/ui/PageHeader';

const formatLabel = (value) => value
  ? value.toLowerCase().split('_').map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join(' ')
  : 'Not set';

const formatDate = (value) => {
  if (!value) return 'Not available';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Not available';
  return new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
};

function Detail({ label, value, icon: Icon }) {
  return (
    <div className="flex min-w-0 gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-4">
      {Icon && (
        <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-[#0D9488] shadow-sm">
          <Icon className="h-4 w-4" />
        </span>
      )}
      <div className="min-w-0">
        <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">{label}</p>
        <p className="mt-1 break-words text-sm font-semibold text-slate-800">{value || 'Not provided'}</p>
      </div>
    </div>
  );
}

function Section({ title, icon: Icon, children }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-3 sm:p-5 lg:p-6 shadow-sm">
      <div className="mb-4 flex items-center gap-2">
        <Icon className="h-5 w-5 text-[#0D9488]" />
        <h2 className="text-base font-extrabold text-slate-900">{title}</h2>
      </div>
      {children}
    </section>
  );
}

export default function ProfilePage() {
  const { user: authUser, refreshUser } = useAuth();
  const currentUser = authUser?.user || authUser;
  const navigate = useNavigate();
  const [profile, setProfile] = useState(currentUser);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [showPhotoMenu, setShowPhotoMenu] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const menuRef = useRef(null);

  const loadProfile = async () => {
    setLoading(true);
    setError('');
    try {
      const freshProfile = await authService.getMyProfile();
      if (!freshProfile || typeof freshProfile !== 'object' || !freshProfile.id) {
        throw new Error('The profile API returned an invalid response.');
      }
      setProfile(freshProfile);
    } catch (requestError) {
      setError(requestError.message || 'Unable to load your profile.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadProfile();
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setShowPhotoMenu(false);
    };
    if (showPhotoMenu) document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showPhotoMenu]);

  const uploadAndSetImage = async (file) => {
    setUploading(true);
    try {
      const mediaRes = await authService.uploadMedia(file, 'PROFILE_PICTURE');
      if (!mediaRes?.fileId) throw new Error('Upload failed — no fileId returned.');
      await authService.updateProfile({ profileImageFileId: mediaRes.fileId });
      toast.success('Profile photo updated!');
      await loadProfile();
      await refreshUser();
    } catch (err) {
      toast.error(err?.message || 'Failed to update profile photo.');
    } finally {
      setUploading(false);
    }
  };

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (file) uploadAndSetImage(file);
    e.target.value = '';
  };

  const openCamera = async () => {
    setShowPhotoMenu(false);
    setShowCamera(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: 640, height: 480 } });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
    } catch {
      toast.error('Camera access denied or not available.');
      closeCamera();
    }
  };

  const capturePhoto = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth || 640;
    canvas.height = videoRef.current.videoHeight || 480;
    canvas.getContext('2d').drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
    canvas.toBlob((blob) => {
      if (blob) {
        const file = new File([blob], 'camera-capture.jpg', { type: 'image/jpeg' });
        uploadAndSetImage(file);
      }
    }, 'image/jpeg', 0.9);
    closeCamera();
  };

  const closeCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setShowCamera(false);
  };

  const displayName = profile?.fullName || profile?.userName || 'Your Profile';
  const statusClass = profile?.status === 'ACTIVE'
    ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
    : 'bg-amber-50 text-amber-700 ring-amber-200';

  return (
    <main className="min-h-0 flex-1 overflow-y-auto p-3 sm:p-5 lg:p-8 scrollbar-thin">
      <div className="mx-auto max-w-[1100px]">
        <PageHeader
          title="My Profile"
          actions={
            <div className="flex gap-2">
              <button type="button" onClick={() => navigate(-1)}
                className="inline-flex items-center gap-2 rounded-xl bg-white/15 backdrop-blur-sm border border-white/20 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-white/25">
                <ArrowLeft className="h-4 w-4" /> Back
              </button>
              <button type="button" onClick={loadProfile} disabled={loading}
                className="inline-flex items-center gap-2 rounded-xl bg-white/15 backdrop-blur-sm border border-white/20 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-white/25 disabled:opacity-60">
                <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} /> Refresh
              </button>
            </div>
          }
        />

        <header className="mb-5 rounded-2xl border border-teal-100 bg-white shadow-sm">
          <div className="h-24 rounded-t-2xl bg-gradient-to-r from-[#0D9488] via-teal-500 to-cyan-400" />
          <div className="flex flex-col gap-3 sm:gap-4 px-3 pb-4 sm:px-5 sm:pb-5 sm:flex-row sm:items-end sm:justify-between lg:px-7">
            <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleFileSelect} />
            <div className="-mt-10 flex min-w-0 items-end gap-4">
              <div className="relative" ref={menuRef}>
                {profile?.profileImageUrl ? (
                  <img src={profile.profileImageUrl} alt={`${displayName} profile`}
                    className="h-20 w-20 rounded-2xl border-4 border-white bg-white object-cover shadow-md" />
                ) : (
                  <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border-4 border-white bg-[#0D9488] text-2xl font-extrabold text-white shadow-md">
                    {displayName.charAt(0).toUpperCase()}
                  </div>
                )}
                <button type="button"
                  onClick={() => setShowPhotoMenu((v) => !v)}
                  disabled={uploading}
                  className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-[#0D9488] text-white shadow-md transition hover:bg-teal-700 disabled:opacity-60"
                  title="Change photo"
                >
                  {uploading
                    ? <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    : <Camera className="h-3.5 w-3.5" />}
                </button>

                {showPhotoMenu && (
                  <div className="absolute left-0 top-full z-50 mt-2 w-44 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl">
                    <button type="button" onClick={openCamera}
                      className="flex w-full items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50">
                      <Video className="h-4 w-4 text-[#0D9488]" /> Take Photo
                    </button>
                    <button type="button" onClick={() => { setShowPhotoMenu(false); fileInputRef.current?.click(); }}
                      className="flex w-full items-center gap-2.5 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50">
                      <Image className="h-4 w-4 text-[#0D9488]" /> Choose from Files
                    </button>
                  </div>
                )}
              </div>
              <div className="min-w-0 pb-1">
                <h1 className="truncate text-xl font-extrabold text-slate-900 sm:text-2xl">{displayName}</h1>
                <p className="mt-0.5 truncate text-sm font-medium text-slate-500">@{profile?.userName || 'username unavailable'}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 sm:pb-1">
              <span className="rounded-full bg-teal-50 px-3 py-1.5 text-xs font-bold text-teal-700">
                {formatLabel(profile?.role)}
              </span>
              <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold ring-1 ${statusClass}`}>
                <CheckCircle2 className="h-3.5 w-3.5" /> {formatLabel(profile?.status)}
              </span>
            </div>
          </div>
        </header>

        {error && (
          <div role="alert" className="mb-5 flex flex-col gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm font-medium text-rose-700 sm:flex-row sm:items-center sm:justify-between">
            <span>{error}</span>
            <button type="button" onClick={loadProfile} className="font-bold underline">Try again</button>
          </div>
        )}

        {loading && !profile ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm">
            <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-4 border-[#0D9488] border-t-transparent" />
            <p className="text-sm font-semibold text-slate-500">Loading your profile...</p>
          </div>
        ) : (
          <div className="space-y-5">
            {profile?.mustChangePassword && (
              <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm font-semibold text-amber-800">
                <ShieldCheck className="h-4 w-4 shrink-0" />
                You need to change your temporary password.
              </div>
            )}

            <button
              type="button"
              onClick={() => navigate('/change-password')}
              className="inline-flex items-center gap-2 rounded-xl border border-teal-200 bg-teal-50 px-5 py-3 text-sm font-bold text-[#0D9488] shadow-sm transition hover:bg-teal-100"
            >
              <KeyRound className="h-4 w-4" /> Change Password
            </button>

            <Section title="Personal information" icon={UserRound}>
              <div className="grid gap-3 sm:grid-cols-2">
                <Detail label="Full name" value={profile?.fullName} icon={UserRound} />
                <Detail label="Username" value={profile?.userName} icon={BriefcaseBusiness} />
                <Detail label="Email address" value={profile?.email} icon={Mail} />
                <Detail label="Phone number" value={profile?.phoneNumber} icon={Phone} />
              </div>
            </Section>

            <Section title="Work & reporting" icon={BriefcaseBusiness}>
              <div className="grid gap-3 sm:grid-cols-2">
                <Detail label="Role" value={formatLabel(profile?.role)} icon={BriefcaseBusiness} />
                <Detail
                  label="Manager"
                  value={profile?.managerName
                    ? `${profile.managerName}${profile.managerRole ? ` · ${formatLabel(profile.managerRole)}` : ''}`
                    : profile?.managerId
                      ? `Manager profile unavailable (ID: ${profile.managerId})`
                      : 'No manager assigned'}
                  icon={UserRound}
                />
                {profile?.statusReason && (
                  <Detail label="Account status note" value={profile.statusReason} icon={ShieldCheck} />
                )}
              </div>
            </Section>

            <Section title="Account activity" icon={Clock3}>
              <div className="grid gap-3 sm:grid-cols-2">
                <Detail label="Last login" value={formatDate(profile?.lastLoginAt)} icon={Clock3} />
                <Detail label="Account created" value={formatDate(profile?.createdAt)} icon={CalendarDays} />
                <Detail label="Last profile update" value={formatDate(profile?.updatedAt)} icon={CalendarDays} />
              </div>
            </Section>
          </div>
        )}
      </div>

      {showCamera && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="relative w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between bg-gradient-to-r from-[#0D9488] to-teal-500 px-5 py-3">
              <h3 className="text-sm font-bold text-white">Take a Photo</h3>
              <button type="button" onClick={closeCamera} className="rounded-full p-1 text-white/80 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="bg-black">
              <video ref={videoRef} autoPlay playsInline muted className="aspect-[4/3] w-full object-cover" />
            </div>
            <div className="flex items-center justify-center gap-4 p-4">
              <button type="button" onClick={closeCamera}
                className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50">
                Cancel
              </button>
              <button type="button" onClick={capturePhoto}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0D9488] px-5 py-2.5 text-sm font-bold text-white shadow-md hover:bg-teal-700">
                <Camera className="h-4 w-4" /> Capture
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
