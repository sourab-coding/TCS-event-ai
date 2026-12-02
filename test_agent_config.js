import { db } from './src/localData.js';

async function test() {
  console.log("Fetching agent_config...");
  let { data, error } = await db.from('agent_config').select('*').eq('org_name', 'FyreWall Demo').single();
  
  if (error && error.code === 'ROW_COUNT') {
    console.log("No row found. Attempting insert...");
    const { data: newConf, error: insertErr } = await db
      .from('agent_config')
      .insert([{ org_name: 'FyreWall Demo' }])
      .select()
      .single();
    console.log("Insert Data:", newConf);
    console.log("Insert Error:", insertErr);
  } else {
    console.log("Select Data:", data);
    console.log("Select Error:", error);
  }
}

test();
