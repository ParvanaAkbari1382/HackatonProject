CREATE TYPE "FriendshipStatus" AS ENUM ('PENDING', 'ACCEPTED', 'DECLINED');
CREATE TYPE "MentorshipRequestStatus" AS ENUM ('PENDING', 'ACCEPTED', 'DECLINED');
CREATE TYPE "ServiceType" AS ENUM ('FREE_ONE_TO_ONE', 'PAID_ONE_TO_ONE', 'MONTHLY_MENTORING', 'GROUP_MENTORING', 'SEMINAR', 'WORKSHOP');
CREATE TYPE "DeliveryMode" AS ENUM ('ONLINE', 'IN_PERSON');
CREATE TYPE "ReportReason" AS ENUM ('HARASSMENT', 'SPAM', 'INAPPROPRIATE', 'OTHER');

ALTER TABLE "FriendshipRequest"
ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "FriendshipRequest"
ALTER COLUMN "status" TYPE "FriendshipStatus"
USING "status"::"FriendshipStatus";
ALTER TABLE "FriendshipRequest"
ALTER COLUMN "status" SET DEFAULT 'PENDING';

ALTER TABLE "MentorshipRequest"
ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "MentorshipRequest"
ALTER COLUMN "status" TYPE "MentorshipRequestStatus"
USING "status"::"MentorshipRequestStatus";
ALTER TABLE "MentorshipRequest"
ALTER COLUMN "status" SET DEFAULT 'PENDING';

ALTER TABLE "MentorService"
ALTER COLUMN "serviceType" DROP DEFAULT,
ALTER COLUMN "delivery" DROP DEFAULT;
ALTER TABLE "MentorService"
ALTER COLUMN "serviceType" TYPE "ServiceType"
USING "serviceType"::"ServiceType",
ALTER COLUMN "delivery" TYPE "DeliveryMode"
USING "delivery"::"DeliveryMode";
ALTER TABLE "MentorService"
ALTER COLUMN "serviceType" SET DEFAULT 'FREE_ONE_TO_ONE',
ALTER COLUMN "delivery" SET DEFAULT 'ONLINE';

ALTER TABLE "SessionBooking"
ALTER COLUMN "deliveryPreference" DROP DEFAULT;
ALTER TABLE "SessionBooking"
ALTER COLUMN "deliveryPreference" TYPE "DeliveryMode"
USING "deliveryPreference"::"DeliveryMode";
ALTER TABLE "SessionBooking"
ALTER COLUMN "deliveryPreference" SET DEFAULT 'ONLINE';

ALTER TABLE "ContentReport"
ALTER COLUMN "reason" TYPE "ReportReason"
USING "reason"::"ReportReason";

ALTER TABLE "ContentReport"
ADD CONSTRAINT "ContentReport_exactly_one_target_check"
CHECK (("targetUserId" IS NOT NULL)::integer + ("groupId" IS NOT NULL)::integer = 1);
