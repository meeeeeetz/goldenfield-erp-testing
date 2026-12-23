const getCreatedBy = (user) => {
    if (!user) return 'System';
    if (user.name) return user.name;
    const fullName = [user.first_name, user.last_name].filter(Boolean).join(' ').trim();
    return fullName || user.email || 'System';
};

module.exports = { getCreatedBy };