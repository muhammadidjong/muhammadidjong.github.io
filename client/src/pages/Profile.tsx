import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useAuth } from '../hooks/useAuth';
import { toast } from 'react-toastify';
import { User, Mail, Phone, MapPin, Calendar, Building, Save, Key } from 'lucide-react';

interface ProfileForm {
  firstName: string;
  lastName: string;
  phone: string;
  address: string;
  email: string;
}

interface PasswordForm {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

const Profile: React.FC = () => {
  const { user, updateProfile, changePassword } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register: registerProfile,
    handleSubmit: handleProfileSubmit,
    formState: { errors: profileErrors },
    reset: resetProfile,
  } = useForm<ProfileForm>({
    defaultValues: {
      firstName: user?.firstName || '',
      lastName: user?.lastName || '',
      phone: user?.phone || '',
      address: user?.address || '',
      email: user?.email || '',
    },
  });

  const {
    register: registerPassword,
    handleSubmit: handlePasswordSubmit,
    formState: { errors: passwordErrors },
    reset: resetPassword,
    watch,
  } = useForm<PasswordForm>();

  const newPassword = watch('newPassword');

  const onProfileSubmit = async (data: ProfileForm) => {
    setIsLoading(true);
    try {
      await updateProfile(data);
      toast.success('Profil berhasil diperbarui');
      setIsEditing(false);
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Gagal memperbarui profil');
    } finally {
      setIsLoading(false);
    }
  };

  const onPasswordSubmit = async (data: PasswordForm) => {
    if (data.newPassword !== data.confirmPassword) {
      toast.error('Konfirmasi password tidak cocok');
      return;
    }

    setIsLoading(true);
    try {
      await changePassword({
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
      });
      toast.success('Password berhasil diubah');
      setShowPasswordForm(false);
      resetPassword();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Gagal mengubah password');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = () => {
    setIsEditing(true);
    resetProfile();
  };

  const handleCancel = () => {
    setIsEditing(false);
    resetProfile();
  };

  if (!user) {
    return <div>Loading...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Profil Saya</h1>
        <p className="mt-1 text-sm text-gray-500">
          Kelola informasi profil dan keamanan akun
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile Information */}
        <div className="lg:col-span-2 space-y-6">
          <div className="card">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-medium text-gray-900">Informasi Profil</h3>
              {!isEditing ? (
                <button
                  onClick={handleEdit}
                  className="btn btn-secondary"
                >
                  Edit Profil
                </button>
              ) : (
                <div className="flex space-x-2">
                  <button
                    onClick={handleCancel}
                    className="btn btn-secondary"
                  >
                    Batal
                  </button>
                  <button
                    onClick={handleProfileSubmit}
                    disabled={isLoading}
                    className="btn btn-primary flex items-center"
                  >
                    <Save className="h-4 w-4 mr-2" />
                    {isLoading ? 'Menyimpan...' : 'Simpan'}
                  </button>
                </div>
              )}
            </div>

            <form onSubmit={handleProfileSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="label">Nama Depan</label>
                  <input
                    {...registerProfile('firstName', { required: 'Nama depan harus diisi' })}
                    disabled={!isEditing}
                    className="input"
                  />
                  {profileErrors.firstName && (
                    <p className="mt-1 text-sm text-red-600">{profileErrors.firstName.message}</p>
                  )}
                </div>
                <div>
                  <label className="label">Nama Belakang</label>
                  <input
                    {...registerProfile('lastName', { required: 'Nama belakang harus diisi' })}
                    disabled={!isEditing}
                    className="input"
                  />
                  {profileErrors.lastName && (
                    <p className="mt-1 text-sm text-red-600">{profileErrors.lastName.message}</p>
                  )}
                </div>
              </div>

              <div>
                <label className="label">Email</label>
                <input
                  {...registerProfile('email', { 
                    required: 'Email harus diisi',
                    pattern: {
                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                      message: 'Format email tidak valid'
                    }
                  })}
                  disabled={!isEditing}
                  className="input"
                />
                {profileErrors.email && (
                  <p className="mt-1 text-sm text-red-600">{profileErrors.email.message}</p>
                )}
              </div>

              <div>
                <label className="label">Telepon</label>
                <input
                  {...registerProfile('phone', { required: 'Telepon harus diisi' })}
                  disabled={!isEditing}
                  className="input"
                />
                {profileErrors.phone && (
                  <p className="mt-1 text-sm text-red-600">{profileErrors.phone.message}</p>
                )}
              </div>

              <div>
                <label className="label">Alamat</label>
                <textarea
                  {...registerProfile('address', { required: 'Alamat harus diisi' })}
                  disabled={!isEditing}
                  rows={3}
                  className="input"
                />
                {profileErrors.address && (
                  <p className="mt-1 text-sm text-red-600">{profileErrors.address.message}</p>
                )}
              </div>
            </form>
          </div>

          {/* Password Change */}
          <div className="card">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-medium text-gray-900">Keamanan</h3>
              <button
                onClick={() => setShowPasswordForm(!showPasswordForm)}
                className="btn btn-secondary flex items-center"
              >
                <Key className="h-4 w-4 mr-2" />
                {showPasswordForm ? 'Batal' : 'Ubah Password'}
              </button>
            </div>

            {showPasswordForm && (
              <form onSubmit={handlePasswordSubmit} className="space-y-4">
                <div>
                  <label className="label">Password Saat Ini</label>
                  <input
                    {...registerPassword('currentPassword', { required: 'Password saat ini harus diisi' })}
                    type="password"
                    className="input"
                  />
                  {passwordErrors.currentPassword && (
                    <p className="mt-1 text-sm text-red-600">{passwordErrors.currentPassword.message}</p>
                  )}
                </div>

                <div>
                  <label className="label">Password Baru</label>
                  <input
                    {...registerPassword('newPassword', { 
                      required: 'Password baru harus diisi',
                      minLength: { value: 6, message: 'Password minimal 6 karakter' }
                    })}
                    type="password"
                    className="input"
                  />
                  {passwordErrors.newPassword && (
                    <p className="mt-1 text-sm text-red-600">{passwordErrors.newPassword.message}</p>
                  )}
                </div>

                <div>
                  <label className="label">Konfirmasi Password Baru</label>
                  <input
                    {...registerPassword('confirmPassword', { 
                      required: 'Konfirmasi password harus diisi',
                      validate: value => value === newPassword || 'Konfirmasi password tidak cocok'
                    })}
                    type="password"
                    className="input"
                  />
                  {passwordErrors.confirmPassword && (
                    <p className="mt-1 text-sm text-red-600">{passwordErrors.confirmPassword.message}</p>
                  )}
                </div>

                <div className="flex justify-end space-x-2">
                  <button
                    type="button"
                    onClick={() => {
                      setShowPasswordForm(false);
                      resetPassword();
                    }}
                    className="btn btn-secondary"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="btn btn-primary"
                  >
                    {isLoading ? 'Mengubah...' : 'Ubah Password'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <div className="card">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Informasi Akun</h3>
            <div className="space-y-4">
              <div className="flex items-center">
                <User className="h-5 w-5 text-gray-400 mr-3" />
                <div>
                  <p className="text-sm font-medium text-gray-900">{user.fullName}</p>
                  <p className="text-sm text-gray-500">Nama Lengkap</p>
                </div>
              </div>
              <div className="flex items-center">
                <Building className="h-5 w-5 text-gray-400 mr-3" />
                <div>
                  <p className="text-sm font-medium text-gray-900">{user.department}</p>
                  <p className="text-sm text-gray-500">Departemen</p>
                </div>
              </div>
              <div className="flex items-center">
                <User className="h-5 w-5 text-gray-400 mr-3" />
                <div>
                  <p className="text-sm font-medium text-gray-900">{user.position}</p>
                  <p className="text-sm text-gray-500">Posisi</p>
                </div>
              </div>
              <div className="flex items-center">
                <Calendar className="h-5 w-5 text-gray-400 mr-3" />
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    {user.lastLogin ? new Date(user.lastLogin).toLocaleDateString('id-ID') : 'Belum pernah login'}
                  </p>
                  <p className="text-sm text-gray-500">Login Terakhir</p>
                </div>
              </div>
            </div>
          </div>

          <div className="card">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Status Akun</h3>
            <div className="flex items-center">
              <div className="h-3 w-3 rounded-full bg-green-400 mr-2" />
              <span className="text-sm text-gray-900">Aktif</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;