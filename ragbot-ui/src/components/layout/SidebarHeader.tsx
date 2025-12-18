import React from 'react';
import { useAppContext } from '../../contexts/app/AppContext';
import { useLogout } from '../../hooks/useLogout';
import { FiLogOut, FiUser } from 'react-icons/fi';

export const SidebarHeader: React.FC = () => {
  const { state } = useAppContext();
  const { handleLogout } = useLogout();

  const user = state.userData;
  const displayName = user
    ? [user?.first_name,  user?.last_name].filter(Boolean).join(' ')
    : 'User';

  return (
    <div className="sidebar-header">
      <div className="sidebar-header__user">
        <div className="sidebar-header__avatar">
          <FiUser size={16} />
        </div>
        <div className="sidebar-header__user-info">
          <div className="sidebar-header__user-name" title={displayName}>
            {displayName}
          </div>
          <div className="sidebar-header__user-email" title={user?.email}>
            {user?.email}
          </div>
        </div>
      </div>
      <button
        type="button"
        className="sidebar-header__logout"
        onClick={handleLogout}
        aria-label="Log out"
      >
        <FiLogOut size={16} />
      </button>
    </div>
  );
};