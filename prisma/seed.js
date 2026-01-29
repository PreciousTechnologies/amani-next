const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  // Create zones
  const amaniZone = await prisma.zone.create({
    data: {
      name: 'Amani Zone',
    },
  });

  const youthZone = await prisma.zone.create({
    data: {
      name: 'Youth Zone',
    },
  });

  console.log('✅ Zones created');

  // Create users
  const adminPassword = await bcrypt.hash('admin123', 10);
  const userPassword = await bcrypt.hash('user123', 10);

  const admin = await prisma.user.create({
    data: {
      name: 'Admin User',
      email: 'admin@amanichurch.com',
      password: adminPassword,
      phone: '+255123456789',
      role: 'ADMIN',
      zoneId: amaniZone.id,
    },
  });

  const leader = await prisma.user.create({
    data: {
      name: 'John Leader',
      email: 'leader@amanichurch.com',
      password: userPassword,
      phone: '+255123456790',
      role: 'LEADER',
      zoneId: amaniZone.id,
    },
  });

  const evangelist = await prisma.user.create({
    data: {
      name: 'Mary Evangelist',
      email: 'evangelist@amanichurch.com',
      password: userPassword,
      phone: '+255123456791',
      role: 'EVANGELIST',
      zoneId: youthZone.id,
    },
  });

  const member1 = await prisma.user.create({
    data: {
      name: 'David Member',
      email: 'david@amanichurch.com',
      password: userPassword,
      phone: '+255123456792',
      role: 'MEMBER',
      zoneId: amaniZone.id,
    },
  });

  const member2 = await prisma.user.create({
    data: {
      name: 'Grace Member',
      email: 'grace@amanichurch.com',
      password: userPassword,
      phone: '+255123456793',
      role: 'MEMBER',
      zoneId: youthZone.id,
    },
  });

  console.log('✅ Users created');

  // Update zones with leaders
  await prisma.zone.update({
    where: { id: amaniZone.id },
    data: { leaderId: leader.id },
  });

  await prisma.zone.update({
    where: { id: youthZone.id },
    data: { leaderId: evangelist.id },
  });

  // Create cells
  const cell1 = await prisma.cell.create({
    data: {
      name: 'Amani Block A Cell',
      zoneId: amaniZone.id,
      leaderId: leader.id,
    },
  });

  const cell2 = await prisma.cell.create({
    data: {
      name: 'Amani Block B Cell',
      zoneId: amaniZone.id,
      leaderId: member1.id,
    },
  });

  const youthCell = await prisma.cell.create({
    data: {
      name: 'Youth Cell',
      zoneId: youthZone.id,
      leaderId: evangelist.id,
    },
  });

  console.log('✅ Cells created');

  // Create events
  const youthEvent = await prisma.event.create({
    data: {
      name: 'Youth Worship Night',
      description: 'Monthly youth worship and fellowship gathering',
      eventDate: new Date('2025-08-15T18:00:00'),
      location: 'Main Church Hall',
      type: 'YOUTH',
      createdById: evangelist.id,
    },
  });

  const harvestEvent = await prisma.event.create({
    data: {
      name: 'Community Harvest Meeting',
      description: 'Evangelism outreach in the community',
      eventDate: new Date('2025-08-20T16:00:00'),
      location: 'Community Center',
      type: 'HARVEST',
      createdById: evangelist.id,
    },
  });

  const sundayService = await prisma.event.create({
    data: {
      name: 'Sunday Service',
      description: 'Weekly Sunday worship service',
      eventDate: new Date('2025-08-18T10:00:00'),
      location: 'Main Church',
      type: 'CHURCH_SERVICE',
      createdById: admin.id,
    },
  });

  console.log('✅ Events created');

  // Create event registrations
  await prisma.eventRegistration.create({
    data: {
      userId: member1.id,
      eventId: youthEvent.id,
      attended: false,
    },
  });

  await prisma.eventRegistration.create({
    data: {
      userId: member2.id,
      eventId: youthEvent.id,
      attended: false,
    },
  });

  await prisma.eventRegistration.create({
    data: {
      userId: member1.id,
      eventId: sundayService.id,
      attended: true,
    },
  });

  console.log('✅ Event registrations created');

  // Create harvest records
  await prisma.harvestRecord.create({
    data: {
      harvesterId: evangelist.id,
      convertName: 'Peter Mwangi',
      location: 'Amani Area Block C',
      followUpId: leader.id,
    },
  });

  await prisma.harvestRecord.create({
    data: {
      harvesterId: evangelist.id,
      convertName: 'Sarah Johnson',
      location: 'Amani Area Block D',
      followUpId: member1.id,
    },
  });

  console.log('✅ Harvest records created');

  // Create weekly reports
  await prisma.weeklyReport.create({
    data: {
      zoneId: amaniZone.id,
      date: new Date('2025-08-10'),
      sundayAtt: 45,
      cellAtt: 32,
      zoneAtt: 28,
      summary: 'Good attendance this week. Youth engagement was particularly strong.',
    },
  });

  await prisma.weeklyReport.create({
    data: {
      zoneId: youthZone.id,
      date: new Date('2025-08-10'),
      sundayAtt: 25,
      cellAtt: 18,
      zoneAtt: 22,
      summary: 'Youth zone showing consistent growth. Planning more outreach activities.',
    },
  });

  console.log('✅ Weekly reports created');

  console.log('🎉 Database seeding completed successfully!');
  console.log('\n📋 Summary:');
  console.log(`- 2 Zones created`);
  console.log(`- 5 Users created (1 Admin, 1 Leader, 1 Evangelist, 2 Members)`);
  console.log(`- 3 Cells created`);
  console.log(`- 3 Events created`);
  console.log(`- 3 Event registrations created`);
  console.log(`- 2 Harvest records created`);
  console.log(`- 2 Weekly reports created`);
  console.log('\n🔐 Login credentials:');
  console.log('Admin: admin@amanichurch.com / admin123');
  console.log('Leader: leader@amanichurch.com / user123');
  console.log('Evangelist: evangelist@amanichurch.com / user123');
  console.log('Members: david@amanichurch.com / user123, grace@amanichurch.com / user123');
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
