import { db } from './src/localData.js';

async function testIncidents() {
  console.log('Testing SQLite Incidents Schema...');

  try {
    // 1. Insert a Mock Incident
    const { data: incident, error: incError } = await db
      .from('security_incidents')
      .insert({
        incident_id: `INC-TEST-${Date.now()}`,
        title: 'Test Incident via Automation',
        severity: 'HIGH',
        status: 'ACTIVE',
        ai_summary: 'This is a test incident generated to verify the SQLite schema.',
        kill_chain: ['Initial Access', 'Execution']
      })
      .select()
      .single();

    if (incError) throw new Error(`Failed to insert incident: ${incError.message}`);
    console.log(`✅ Successfully inserted incident: ${incident.incident_id}`);

    // 2. Insert Affected Asset
    const { data: asset, error: assetError } = await db
      .from('affected_assets')
      .insert({
        incident_id: incident.id,
        hostname: 'TEST-SERVER-01',
        ip_address: '10.0.0.99',
        os_version: 'Linux Ubuntu',
        quarantine_status: 'ISOLATED'
      })
      .select()
      .single();

    if (assetError) throw new Error(`Failed to insert asset: ${assetError.message}`);
    console.log(`✅ Successfully inserted affected asset: ${asset.hostname}`);

    // 3. Insert Extracted IOC
    const { data: ioc, error: iocError } = await db
      .from('extracted_iocs')
      .insert({
        incident_id: incident.id,
        ioc_type: 'IPv4',
        ioc_value: '8.8.8.8',
        verdict: 'SUSPICIOUS',
        context: 'Test IOC entry'
      })
      .select()
      .single();

    if (iocError) throw new Error(`Failed to insert IOC: ${iocError.message}`);
    console.log(`✅ Successfully inserted IOC: ${ioc.ioc_value}`);

    // 4. Fetch the full structure (Join)
    console.log('\nFetching Joined Incident Data...');
    const { data: joinedData, error: joinError } = await db
      .from('security_incidents')
      .select('*, affected_assets(*), extracted_iocs(*)')
      .eq('id', incident.id)
      .single();

    if (joinError) throw new Error(`Failed to fetch joined data: ${joinError.message}`);
    
    console.log('✅ SQLite Schema Validation Passed! Result Object:');
    console.dir(joinedData, { depth: null });

  } catch (err) {
    console.error(`❌ TEST FAILED:`, err.message);
  }
}

testIncidents();
