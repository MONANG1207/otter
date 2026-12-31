export const FAQ_ITEMS = [
  {
    group: 'Starting',
    q: 'What is Otter?',
    a: 'Otter connects factories that have steel scrap with recyclers who buy it. A nearby driver does the pickup.',
  },
  {
    group: 'Starting',
    q: 'How much does it cost?',
    a: 'Posting is free. The factory pays 3% of the scrap value when an order is completed. The recycler pays for transport.',
  },
  {
    group: 'Starting',
    q: 'Who sets the price?',
    a: 'Recyclers offer a price per kg. The factory chooses which offer to accept.',
  },
  {
    group: 'Starting',
    q: 'When does the factory get paid?',
    a: 'After the recycler weighs the load and confirms it. In this demo, payments are not real.',
  },
  {
    group: 'Starting',
    q: 'Why is my account waiting for approval?',
    a: 'Our team checks your details before you can trade. You will see the result when you log in.',
  },
  {
    group: 'Pickup and weight',
    q: 'What is the pickup code?',
    a: 'A 6-digit code shown to the factory. Tell it to the driver only when they are standing in front of you.',
  },
  {
    group: 'Pickup and weight',
    q: 'I do not know the exact weight. Can I still post?',
    a: 'Yes. Enter an approximate weight. The load is weighed at pickup.',
  },
  {
    group: 'Pickup and weight',
    q: 'What if the two weights are different?',
    a: 'A difference of up to 20 kg or 0.5%, whichever is larger, is accepted, and the recycler’s weight is used. Beyond that, the payment is held and our team decides.',
  },
  {
    group: 'Money and problems',
    q: 'Why does the recycler pay more than the scrap value at first?',
    a: 'The deposit includes 10% extra in case the load is heavier, plus the transport fare. Anything extra is refunded.',
  },
  {
    group: 'Money and problems',
    q: 'Can the factory cancel?',
    a: 'Yes, until the driver has entered the pickup code. It is free before a driver accepts the job. After that, the fee is ₹500.',
  },
  {
    group: 'Money and problems',
    q: 'What if the scrap is not as described?',
    a: 'The recycler can offer a new price, which the factory must accept, or return the load. If it is returned, our team decides who pays the fares.',
  },
  {
    group: 'Money and problems',
    q: 'Who can see my phone number and address?',
    a: 'Recyclers see a factory’s phone number and exact address only after the offer is accepted and the deposit is paid.',
  },
] as const;
