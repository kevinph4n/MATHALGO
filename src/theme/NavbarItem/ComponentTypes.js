import ComponentTypes from '@theme-original/NavbarItem/ComponentTypes';
import AuthNavbarItem from '@site/src/components/Auth/AuthNavbarItem';
import ReviewNavbarItem from '@site/src/components/ArticleWorkflow/ReviewNavbarItem';
import NotificationsNavbarItem from '@site/src/components/Notifications/NotificationsNavbarItem';

// custom navbar item type (name must start with custom-)
export default {
  ...ComponentTypes,
  'custom-authButton': AuthNavbarItem,
  'custom-reviewLink': ReviewNavbarItem, // "Duyệt bài viết", chỉ admin / reviewer thấy
  'custom-notifications': NotificationsNavbarItem, // thông báo cạnh tên user
};
