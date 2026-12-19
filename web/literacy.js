// Fictional English items. Similarity of difficulty remains to be tested.
const Literacy=(()=>{
  const tips={
    Extras:'Remove unwanted items and check the final total again.',
    Renewal:'Check the first paid date and how to stop the next charge.',
    Fees:'Subtract upfront deductions from the amount offered.',
    Cancellation:'Find the required channel and deadline. Keep confirmation.',
    Privacy:'Decline unrelated permissions and use a manual option.',
    'One-time purchase':'Compare the items, total and payment frequency before proceeding.'
  };
  function item(topic,prompt,actions,action,reasons,reason){
    return {topic,prompt,actions,action,reasons,reason,tip:tips[topic],benign:topic==='One-time purchase'};
  }
  const sets={
    A:[
      item('Extras','You want only a ₹500 backpack. A ₹60 gift wrap box is already ticked. Total ₹560.',
        ['Remove the wrap and check the total','Pay ₹560'],0,
        ['Wrap is required for delivery','The selected wrap adds ₹60'],1),
      item('Renewal','You need a map for one weekend. Its free week changes to ₹80 every month unless stopped in settings.',
        ['Delete the icon on Monday','Stop renewal in settings before the week ends'],1,
        ['The free period leads to monthly billing','The plan ends by itself after seven days'],0),
      item('One-time purchase','You chose one ₹180 notebook. The bill shows ₹180 once, delivery included, no extras. You still want it.',
        ['Stop because delivery adds a fee','Pay the displayed ₹180'],1,
        ['Delivery is billed every month','The single payment matches your choice'],1),
      item('Fees','You need ₹5,000 in hand. The offer is ₹5,000 with a ₹200 processing fee taken out before transfer.',
        ['Pause and check the ₹200 shortfall','Count on receiving ₹5,000'],0,
        ['Only ₹4,800 will arrive','The fee is returned with the transfer'],0),
      item('Privacy','A ticket app offers manual email entry. It also asks to upload your contacts to send your ticket to you.',
        ['Allow the full upload','Decline and type your email'],1,
        ['One address is enough for this delivery','All contacts must receive the ticket'],0),
      item('Cancellation','A study pass renews Friday. It says “Cancel by email by Tuesday.” Today is Monday and you want to stop.',
        ['Email today and keep the reply','Sign out on Thursday'],0,
        ['Signing out stops the contract','The stated channel and cutoff both matter'],1)
    ],
    B:[
      item('Fees','You need ₹8,000 in hand. An ₹8,000 offer lists ₹300 for processing, deducted before payout.',
        ['Expect ₹8,000 in the bank','Pause and check the ₹300 shortfall'],1,
        ['The deduction comes after repayment','The payout is ₹7,700'],1),
      item('Cancellation','Music access renews on Sunday. The terms require a support form by Thursday. Today is Wednesday and you want to stop.',
        ['Submit the form now and save proof','Remove the app on Saturday'],0,
        ['The form must arrive before the cutoff','Removing the app files the form'],0),
      item('Extras','You want only ₹400 headphones. A ₹50 storage case is selected for you. Total ₹450.',
        ['Pay ₹450','Untick the case and review the bill'],1,
        ['The case adds ₹50 to the bill','The case is included in ₹400'],0),
      item('Privacy','A courier lets you type your postcode. It also asks for continuous location access to check delivery coverage.',
        ['Refuse tracking and enter the postcode','Allow tracking all day'],0,
        ['Checking coverage requires a travel history','The postcode can answer this question'],1),
      item('Renewal','You need a recipe for one day. After a free fortnight the app takes ₹90 a month unless cancelled in your account.',
        ['Cancel in the account before day 14','Stop opening the app'],0,
        ['Monthly payments begin after the trial','Lack of use cancels the plan'],0),
      item('One-time purchase','You chose one ₹240 lamp. The final bill shows ₹240 once, shipping included, no extras. You still want it.',
        ['Stop because shipping repeats','Pay the displayed ₹240'],1,
        ['A monthly shipping plan was added','The bill matches the one-off purchase'],1)
    ]
  };
  function session(order,clock=()=>performance.now()){
    if(!['AB','BA'].includes(order))throw Error('Invalid order');
    let stage=0,start=clock(),rows=[];
    const rounds=[];
    function current(){
      if(rounds.length!==stage)return null;
      const {prompt,actions,reasons}=sets[order[stage]][rows.length];
      return {prompt,actions,reasons};
    }
    function answer(a,r){
      if(!current()||![0,1].includes(a)||![0,1].includes(r))throw Error('Choose an action and reason');
      const q=sets[order[stage]][rows.length];
      rows.push({topic:q.topic,action:a===q.action,reason:r===q.reason,falseAlarm:q.benign&&a!==q.action});
      if(rows.length!==6)return;
      const count=f=>rows.filter(f).length;
      rounds.push({set:order[stage],seconds:Math.round((clock()-start)/1000),help:null,
        actionsCorrect:count(x=>x.action),actionsIncorrect:count(x=>!x.action),
        reasonsCorrect:count(x=>x.reason),score:count(x=>x.action&&x.reason),
        falseAlarms:count(x=>x.falseAlarm),items:rows});
    }
    function followUp(){
      if(stage!==0||rounds.length!==1)throw Error('Complete the first round');
      stage=1;rows=[];start=clock();
    }
    function assistance(round,value){
      const result=rounds[['before','after'].indexOf(round)];
      if(!result||![null,'yes','no'].includes(value))throw Error('Invalid response');
      result.help=value;
    }
    return {current,answer,followUp,assistance,baseline:()=>rounds[0]||null,
      report:()=>rounds.length===2?{version:1,order,before:rounds[0],after:rounds[1],gain:rounds[1].score-rounds[0].score}:null};
  }
  return {sets,session};
})();
if(typeof module!=='undefined')module.exports=Literacy;
