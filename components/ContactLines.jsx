import Link from 'next/link';
import { CONTACT } from '@/lib/pricing';

export default function ContactLines() {
  return (
    <ul className='list-disc pr-5 space-y-1'>
      <li>
        فرم تماس: <Link href='/contact' className='text-blue-600 underline'>khanedade.ir/contact</Link>
      </li>
      {CONTACT.phone && <li>تلفن: <span dir='ltr'>{CONTACT.phone}</span></li>}
      {CONTACT.email && <li>ایمیل: <span dir='ltr'>{CONTACT.email}</span></li>}
      {CONTACT.address && <li>نشانی: {CONTACT.address}</li>}
    </ul>
  );
}
