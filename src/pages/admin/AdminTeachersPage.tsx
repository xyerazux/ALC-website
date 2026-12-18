import { useEffect, useState, type FormEvent } from 'react';
import { Pencil, Plus, Trash2, Users } from 'lucide-react';
import { useDocumentHead } from '../../hooks/useDocumentHead';
import {
  deleteTeacherAdmin,
  fetchAllTeachersAdmin,
  upsertTeacherAdmin,
} from '../../services/adminContentService';
import type { TeacherProfile } from '../../types/content';
import { ImageUploader } from '../../components/admin/ImageUploader';
import { StatusToast, type ToastMessage } from '../../components/admin/StatusToast';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { EmptyState } from '../../components/common/EmptyState';

interface TeacherFormState {
  id?: string;
  fullName: string;
  roleTitle: string;
  unitScope: TeacherProfile['unitScope'];
  educationOrCertification: string;
  shortBio: string;
  photoUrl: string | null;
  isPublished: boolean;
  sortOrder: number;
}

const EMPTY_FORM: TeacherFormState = {
  fullName: '',
  roleTitle: '',
  unitScope: 'PAUD Al-Muhzam',
  educationOrCertification: '',
  shortBio: '',
  photoUrl: null,
  isPublished: true,
  sortOrder: 1,
};

export function AdminTeachersPage() {
  const [teachers, setTeachers] = useState<TeacherProfile[]>([]);
  const [form, setForm] = useState<TeacherFormState>(EMPTY_FORM);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<TeacherProfile | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  useDocumentHead({
    title: 'Kelola Pengajar & Pengelola — Dashboard Admin',
    description: 'Pengelolaan profil pengajar dan pengelola Al-Muhzam Learning Center.',
    path: '/admin/pengajar',
    noIndex: true,
  });

  async function loadTeachers() {
    setLoading(true);
    try {
      setTeachers(await fetchAllTeachersAdmin());
    } catch (err) {
      setToast({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal memuat data pengajar.',
      });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadTeachers();
  }, []);

  function startEdit(t: TeacherProfile) {
    setForm({
      id: t.id,
      fullName: t.fullName,
      roleTitle: t.roleTitle,
      unitScope: t.unitScope,
      educationOrCertification: t.educationOrCertification,
      shortBio: t.shortBio,
      photoUrl: t.photoUrl,
      isPublished: t.isPublished,
      sortOrder: t.sortOrder,
    });
    setShowForm(true);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setToast(null);
    try {
      await upsertTeacherAdmin(form);
      setToast({
        type: 'success',
        text: form.id ? 'Profil pengajar berhasil diperbarui.' : 'Pengajar baru berhasil ditambahkan.',
      });
      setForm(EMPTY_FORM);
      setShowForm(false);
      await loadTeachers();
    } catch (err) {
      setToast({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal menyimpan data pengajar.',
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setSaving(true);
    try {
      await deleteTeacherAdmin(deleteTarget.id);
      setToast({ type: 'success', text: `Profil "${deleteTarget.fullName}" telah dihapus.` });
      setDeleteTarget(null);
      await loadTeachers();
    } catch (err) {
      setToast({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal menghapus data pengajar.',
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-[var(--alc-navy)]">
            Kelola Pengajar &amp; Pengelola
          </h1>
          <p className="mt-1 text-sm text-[var(--alc-ink-muted)]">
            Hanya tambahkan profil tenaga pendidik yang sudah disetujui untuk dipublikasikan.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setForm({ ...EMPTY_FORM, sortOrder: teachers.length + 1 });
            setShowForm(true);
          }}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-[var(--radius-sm)] bg-[var(--alc-navy)] px-4 py-2 text-sm font-semibold text-white hover:bg-[var(--alc-navy-deep)]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Tambah Pengajar</span>
        </button>
      </div>

      <div className="mt-5">
        <StatusToast message={toast} onDismiss={() => setToast(null)} />
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="mb-8 space-y-4 rounded-[var(--radius-md)] border border-[var(--alc-border)] bg-white p-5 sm:p-6"
        >
          <h2 className="font-heading text-lg font-bold text-[var(--alc-navy)]">
            {form.id ? 'Ubah Data Pengajar' : 'Tambah Pengajar Baru'}
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="t-name" className="block text-sm font-semibold text-[var(--alc-navy)]">
                Nama Lengkap *
              </label>
              <input
                id="t-name"
                type="text"
                required
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                className="mt-1.5 w-full rounded-[var(--radius-sm)] border border-[var(--alc-border)] px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="t-role" className="block text-sm font-semibold text-[var(--alc-navy)]">
                Jabatan / Peran *
              </label>
              <input
                id="t-role"
                type="text"
                required
                placeholder="Contoh: Guru PAUD / Pengajar Al-Qur'an"
                value={form.roleTitle}
                onChange={(e) => setForm({ ...form, roleTitle: e.target.value })}
                className="mt-1.5 w-full rounded-[var(--radius-sm)] border border-[var(--alc-border)] px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="t-unit" className="block text-sm font-semibold text-[var(--alc-navy)]">
                Unit Terkait
              </label>
              <select
                id="t-unit"
                value={form.unitScope}
                onChange={(e) =>
                  setForm({ ...form, unitScope: e.target.value as TeacherProfile['unitScope'] })
                }
                className="mt-1.5 w-full rounded-[var(--radius-sm)] border border-[var(--alc-border)] bg-white px-3.5 py-2 text-sm"
              >
                <option value="PAUD Al-Muhzam">PAUD Al-Muhzam</option>
                <option value="Rumah Qur'an Al-Muhzam">Rumah Qur&apos;an Al-Muhzam</option>
                <option value="ALC">Al-Muhzam Learning Center (Umum)</option>
              </select>
            </div>

            <div>
              <label htmlFor="t-edu" className="block text-sm font-semibold text-[var(--alc-navy)]">
                Pendidikan / Sertifikasi (Opsional)
              </label>
              <input
                id="t-edu"
                type="text"
                placeholder="Contoh: S1 Pendidikan Bahasa Inggris / Sertifikasi UMMI"
                value={form.educationOrCertification}
                onChange={(e) => setForm({ ...form, educationOrCertification: e.target.value })}
                className="mt-1.5 w-full rounded-[var(--radius-sm)] border border-[var(--alc-border)] px-3.5 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label htmlFor="t-bio" className="block text-sm font-semibold text-[var(--alc-navy)]">
              Deskripsi Singkat (Opsional)
            </label>
            <textarea
              id="t-bio"
              rows={3}
              value={form.shortBio}
              onChange={(e) => setForm({ ...form, shortBio: e.target.value })}
              className="mt-1.5 w-full rounded-[var(--radius-sm)] border border-[var(--alc-border)] px-3.5 py-2 text-sm"
            />
          </div>

          <ImageUploader
            label="Foto Pengajar (Opsional)"
            currentUrl={form.photoUrl}
            folder="pengajar"
            onUploaded={(url) => setForm({ ...form, photoUrl: url })}
            onClear={() => setForm({ ...form, photoUrl: null })}
          />

          <div className="flex flex-wrap items-center gap-6 pt-2">
            <label className="inline-flex items-center gap-2 text-sm font-medium text-[var(--alc-ink)]">
              <input
                type="checkbox"
                checked={form.isPublished}
                onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
                className="h-4 w-4"
              />
              <span>Tampilkan di website publik</span>
            </label>

            <div className="flex items-center gap-2">
              <label htmlFor="t-order" className="text-sm text-[var(--alc-ink-muted)]">
                Urutan tampil:
              </label>
              <input
                id="t-order"
                type="number"
                min={1}
                value={form.sortOrder}
                onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) || 1 })}
                className="w-20 rounded-[var(--radius-sm)] border border-[var(--alc-border)] px-2.5 py-1.5 text-sm"
              />
            </div>
          </div>

          <div className="flex flex-wrap justify-end gap-3 border-t border-[var(--alc-border)] pt-4">
            <button
              type="button"
              onClick={() => {
                setShowForm(false);
                setForm(EMPTY_FORM);
              }}
              className="min-h-[40px] rounded-[var(--radius-sm)] border border-[var(--alc-border)] px-4 py-2 text-sm font-medium"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="min-h-[40px] rounded-[var(--radius-sm)] bg-[var(--alc-navy)] px-5 py-2 text-sm font-semibold text-white disabled:opacity-50"
            >
              {saving ? 'Menyimpan...' : 'Simpan Data'}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="text-sm text-[var(--alc-ink-muted)]">Memuat daftar pengajar...</p>
      ) : teachers.length === 0 ? (
        <EmptyState
          icon={Users}
          title="Belum Ada Data Pengajar"
          description="Tambahkan profil pengajar dan pengelola resmi ALC ketika data dan izin publikasi foto sudah siap."
        />
      ) : (
        <div className="space-y-3">
          {teachers.map((t) => (
            <div
              key={t.id}
              className="flex flex-col justify-between gap-4 rounded-[var(--radius-md)] border border-[var(--alc-border)] bg-white p-4 sm:flex-row sm:items-center"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-heading text-base font-bold text-[var(--alc-navy)]">
                    {t.fullName}
                  </span>
                  <span
                    className={`rounded px-2 py-0.5 text-[11px] font-semibold ${
                      t.isPublished
                        ? 'bg-emerald-50 text-emerald-800'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {t.isPublished ? 'Tampil Publik' : 'Disembunyikan'}
                  </span>
                </div>
                <p className="text-sm text-[var(--alc-ink-muted)]">
                  {t.roleTitle} • {t.unitScope}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => startEdit(t)}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-[var(--radius-sm)] border border-[var(--alc-border)] px-3 py-1.5 text-xs font-semibold text-[var(--alc-navy)] hover:bg-[var(--alc-warm)]"
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Ubah</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(t)}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-[var(--radius-sm)] border border-red-200 px-3 py-1.5 text-xs font-semibold text-[var(--alc-brick)] hover:bg-[var(--alc-brick-soft)]"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Hapus</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Hapus Data Pengajar?"
        message={`Apakah Anda yakin ingin menghapus profil "${deleteTarget?.fullName ?? ''}"? Tindakan ini tidak dapat dibatalkan.`}
        loading={saving}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
