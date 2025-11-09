import { cases, smsResponses, volunteers } from '@/lib/data';
import { SmsResponseList } from './components/sms-response-list';

export default function SmsResponsesPage() {
  return (
    <SmsResponseList
      cases={cases}
      responses={smsResponses}
      volunteers={volunteers}
    />
  );
}
