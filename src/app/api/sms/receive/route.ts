
import { NextRequest, NextResponse } from 'next/server';
import { getSdks } from '@/firebase/server';
import { collection, query, where, getDocs, writeBatch, Timestamp, limit } from 'firebase/firestore';

// This is a simplified parser. A real app would need more robust parsing.
const parseSms = (body: string) => {
    const bodyLower = body.toLowerCase().trim();
    const parts = bodyLower.split(' ').map(p => p.trim());
    
    let response: 'Accepted' | 'Declined' | null = null;
    if (parts.includes('yes')) {
        response = 'Accepted';
    } else if (parts.includes('no')) {
        response = 'Declined';
    }

    // Find the part that looks like a case ID prefix, e.g., "case-001"
    const caseIdPart = parts.find(p => p.match(/^[a-zA-Z0-9]+$/));

    return { response, caseIdPart };
}

export async function POST(req: NextRequest) {
  const { firestore } = getSdks();
  
  // In a real app with Twilio, the body is URL-encoded.
  // For testing with tools like Postman, you might send JSON.
  let from: string;
  let body: string;

  const contentType = req.headers.get('content-type');
  if (contentType?.includes('application/x-www-form-urlencoded')) {
    const formData = await req.formData();
    from = formData.get('From') as string;
    body = formData.get('Body') as string;
  } else { // Assume JSON for testing
    const json = await req.json();
    from = json.from;
    body = json.body;
  }

  console.log(`Received SMS from: ${from}`);
  console.log(`Body: ${body}`);

  if (!from || !body) {
    return NextResponse.json({ error: 'Missing "From" or "Body" in request' }, { status: 400 });
  }

  const { response, caseIdPart } = parseSms(body);

  if (!response || !caseIdPart) {
    console.log('Could not parse response or case ID from SMS body.');
    return NextResponse.json({ error: 'Could not parse SMS.' }, { status: 400 });
  }

  try {
    // Find the responder (volunteer or driver) by their phone number
    const volunteersRef = collection(firestore, 'volunteers');
    const driversRef = collection(firestore, 'drivers');
    
    const volQuery = query(volunteersRef, where('phone', '==', from), limit(1));
    const drvQuery = query(driversRef, where('phone', '==', from), limit(1));

    const [volSnapshot, drvSnapshot] = await Promise.all([getDocs(volQuery), getDocs(drvQuery)]);
    
    let responderId: string | null = null;
    if (!volSnapshot.empty) {
        responderId = volSnapshot.docs[0].id;
    } else if (!drvSnapshot.empty) {
        responderId = drvSnapshot.docs[0].id;
    }

    if (!responderId) {
        console.error(`No volunteer or driver found with phone number: ${from}`);
        return NextResponse.json({ error: 'Responder not found.' }, { status: 404 });
    }

    // Find the 'Pending' response for this user and case.
    // This is a simplification. A real app would need a more robust way to match responses.
    const responsesRef = collection(firestore, 'responses');
    const responseQuery = query(
        responsesRef,
        where('responderId', '==', responderId),
        where('response', '==', 'Pending'),
        orderBy('date', 'desc'),
        limit(1) // Get the most recent pending request for this user
    );

    const responseSnapshot = await getDocs(responseQuery);

    if (responseSnapshot.empty) {
        console.error(`No pending SMS dispatch found for responder: ${responderId}`);
        return NextResponse.json({ error: 'No pending dispatch found for this user.' }, { status: 404 });
    }

    const responseDoc = responseSnapshot.docs[0];

    const batch = writeBatch(firestore);
    batch.update(responseDoc.ref, {
        response: response,
        date: Timestamp.now()
    });

    await batch.commit();

    console.log(`Successfully updated response ${responseDoc.id} to "${response}"`);
    
    // In a Twilio app, you respond with TwiML (XML)
    // For now, we'll just send JSON.
    return NextResponse.json({ success: true, message: 'Response recorded.' });

  } catch (error) {
    console.error('Error processing incoming SMS:', error);
    return NextResponse.json({ error: 'Internal server error.' }, { status: 500 });
  }
}
