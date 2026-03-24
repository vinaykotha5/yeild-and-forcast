import { useState } from 'react';
import {
    MdPerson,
    MdEmail,
    MdPhone,
    MdLocationOn,
    MdEdit,
    MdSave,
    MdLock,
    MdCheckCircle,
    MdCancel
} from 'react-icons/md';
import api from '../services/api';
import { useToast } from './ToastContext';
import './ProfileSettings.css';

function ProfileSettings({ user, onLogout, onUserUpdate }) {
    const [editing, setEditing] = useState(false);
    const [changingPassword, setChangingPassword] = useState(false);
    const [saving, setSaving] = useState(false);
    const [success, setSuccess] = useState('');
    const [error, setError] = useState('');
    const toast = useToast();

    const [formData, setFormData] = useState({
        full_name: user?.full_name || '',
        phone: user?.phone || '',
        location: user?.location || '',
    });

    const [passwordData, setPasswordData] = useState({
        current_password: '',
        new_password: '',
        confirm_password: '',
    });

    const handleProfileSave = async () => {
        setSaving(true);
        setError('');
        setSuccess('');
        try {
            const response = await api.put('/auth/profile', formData);
            const updatedUser = { ...user, ...formData };
            onUserUpdate(updatedUser);
            toast.success('Profile updated successfully!');
            setEditing(false);
        } catch (err) {
            toast.error(err.response?.data?.error || 'Failed to update profile.');
        } finally {
            setSaving(false);
        }
    };

    const handlePasswordChange = async () => {
        if (passwordData.new_password !== passwordData.confirm_password) {
            setError('New passwords do not match.');
            return;
        }
        if (passwordData.new_password.length < 6) {
            setError('New password must be at least 6 characters.');
            return;
        }
        setSaving(true);
        setError('');
        setSuccess('');
        try {
            await api.put('/auth/profile/password', {
                current_password: passwordData.current_password,
                new_password: passwordData.new_password,
            });
            toast.success('Password changed successfully!');
            setChangingPassword(false);
            setPasswordData({ current_password: '', new_password: '', confirm_password: '' });
        } catch (err) {
            toast.error(err.response?.data?.error || 'Failed to change password.');
        } finally {
            setSaving(false);
        }
    };

    const handleCancel = () => {
        setFormData({
            full_name: user?.full_name || '',
            phone: user?.phone || '',
            location: user?.location || '',
        });
        setEditing(false);
        setError('');
    };

    return (
        <div className="profile-settings-page">

            <div className="container">
                <div className="page-header">
                    <h1>Profile Settings</h1>
                    <p>Manage your account information</p>
                </div>

                {success && (
                    <div className="alert alert-success">
                        <MdCheckCircle /> {success}
                    </div>
                )}
                {error && (
                    <div className="alert alert-error">
                        <MdCancel /> {error}
                    </div>
                )}

                {/* Profile Info Card */}
                <div className="card profile-card">
                    <div className="profile-avatar-section">
                        <div className="profile-avatar-large">
                            <MdPerson />
                        </div>
                        <div className="profile-meta">
                            <h2>{user?.full_name}</h2>
                            <span className={`role-badge role-${user?.user_type}`}>
                                {user?.user_type}
                            </span>
                        </div>
                    </div>

                    <div className="card-header">
                        <h3 className="card-title">Personal Information</h3>
                        {!editing && (
                            <button
                                className="btn btn-primary btn-sm"
                                onClick={() => { setEditing(true); setSuccess(''); setError(''); }}
                            >
                                <MdEdit /> Edit
                            </button>
                        )}
                    </div>

                    <div className="profile-fields">
                        <div className="field-row">
                            <div className="field-icon"><MdPerson /></div>
                            <div className="field-content">
                                <label>Full Name</label>
                                {editing ? (
                                    <input
                                        className="form-input"
                                        value={formData.full_name}
                                        onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                                        placeholder="Your full name"
                                    />
                                ) : (
                                    <span>{user?.full_name || '—'}</span>
                                )}
                            </div>
                        </div>

                        <div className="field-row">
                            <div className="field-icon"><MdEmail /></div>
                            <div className="field-content">
                                <label>Email</label>
                                <span className="muted">{user?.email}</span>
                            </div>
                        </div>

                        <div className="field-row">
                            <div className="field-icon"><MdPhone /></div>
                            <div className="field-content">
                                <label>Phone</label>
                                {editing ? (
                                    <input
                                        className="form-input"
                                        value={formData.phone}
                                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                        placeholder="+91 XXXXX XXXXX"
                                    />
                                ) : (
                                    <span>{user?.phone || '—'}</span>
                                )}
                            </div>
                        </div>

                        <div className="field-row">
                            <div className="field-icon"><MdLocationOn /></div>
                            <div className="field-content">
                                <label>Location</label>
                                {editing ? (
                                    <input
                                        className="form-input"
                                        value={formData.location}
                                        onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                                        placeholder="e.g. Hyderabad"
                                    />
                                ) : (
                                    <span>{user?.location || '—'}</span>
                                )}
                            </div>
                        </div>
                    </div>

                    {editing && (
                        <div className="profile-actions">
                            <button
                                className="btn btn-secondary"
                                onClick={handleCancel}
                                disabled={saving}
                            >
                                Cancel
                            </button>
                            <button
                                className="btn btn-primary"
                                onClick={handleProfileSave}
                                disabled={saving}
                            >
                                {saving ? (
                                    <><div className="spinner" style={{ width: '14px', height: '14px', marginRight: '6px' }} />Saving...</>
                                ) : (
                                    <><MdSave /> Save Changes</>
                                )}
                            </button>
                        </div>
                    )}
                </div>

                {/* Change Password Card */}
                <div className="card">
                    <div className="card-header">
                        <h3 className="card-title"><MdLock /> Change Password</h3>
                        {!changingPassword && (
                            <button
                                className="btn btn-secondary btn-sm"
                                onClick={() => { setChangingPassword(true); setSuccess(''); setError(''); }}
                            >
                                Change Password
                            </button>
                        )}
                    </div>

                    {changingPassword && (
                        <div className="password-fields">
                            <div className="form-group">
                                <label className="form-label">Current Password</label>
                                <input
                                    type="password"
                                    className="form-input"
                                    value={passwordData.current_password}
                                    onChange={(e) => setPasswordData({ ...passwordData, current_password: e.target.value })}
                                    placeholder="Enter current password"
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label">New Password</label>
                                <input
                                    type="password"
                                    className="form-input"
                                    value={passwordData.new_password}
                                    onChange={(e) => setPasswordData({ ...passwordData, new_password: e.target.value })}
                                    placeholder="At least 6 characters"
                                />
                            </div>
                            <div className="form-group">
                                <label className="form-label">Confirm New Password</label>
                                <input
                                    type="password"
                                    className="form-input"
                                    value={passwordData.confirm_password}
                                    onChange={(e) => setPasswordData({ ...passwordData, confirm_password: e.target.value })}
                                    placeholder="Repeat new password"
                                />
                            </div>
                            <div className="profile-actions">
                                <button
                                    className="btn btn-secondary"
                                    onClick={() => { setChangingPassword(false); setPasswordData({ current_password: '', new_password: '', confirm_password: '' }); setError(''); }}
                                    disabled={saving}
                                >
                                    Cancel
                                </button>
                                <button
                                    className="btn btn-primary"
                                    onClick={handlePasswordChange}
                                    disabled={saving}
                                >
                                    {saving ? (
                                        <><div className="spinner" style={{ width: '14px', height: '14px', marginRight: '6px' }} />Saving...</>
                                    ) : (
                                        <><MdSave /> Update Password</>
                                    )}
                                </button>
                            </div>
                        </div>
                    )}

                    {!changingPassword && (
                        <p className="muted" style={{ padding: '0 0 8px 0' }}>
                            Keep your account secure by using a strong, unique password.
                        </p>
                    )}
                </div>

                {/* Account Info Card */}
                <div className="card">
                    <div className="card-header">
                        <h3 className="card-title">Account Information</h3>
                    </div>
                    <div className="account-info-grid">
                        <div className="account-info-item">
                            <span className="info-label">Username</span>
                            <span className="info-value">{user?.username || user?.email}</span>
                        </div>
                        <div className="account-info-item">
                            <span className="info-label">Account Type</span>
                            <span className={`info-value role-badge role-${user?.user_type}`}>{user?.user_type}</span>
                        </div>
                        <div className="account-info-item">
                            <span className="info-label">Account Status</span>
                            <span className="info-value" style={{ color: '#10b981' }}>● Active</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ProfileSettings;
