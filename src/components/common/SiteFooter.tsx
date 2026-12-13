// Public legal links. Plain anchors (not router links) so the browser loads the
// static /privacy-policy page served by the host instead of an in-app route.
export const PRIVACY_POLICY_URL = '/privacy-policy'
export const ACCOUNT_DELETION_URL = 'https://smashpoint-whatsapp-reminders-prod.onrender.com/account-deletion'

const SiteFooter = ({ className = '' }: { className?: string }) => (
  <footer className={`site-footer ${className}`.trim()} aria-label="Legal">
    <span>© Global Tech Byte Private Limited</span>
    <a href={PRIVACY_POLICY_URL}>Privacy Policy</a>
    <a href={ACCOUNT_DELETION_URL} rel="noopener">Delete account</a>
  </footer>
)

export default SiteFooter
