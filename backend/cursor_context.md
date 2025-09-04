This is the backend project for Bribank plateform.
Bribank is an app that allows bank employees to enroll users in remote location with pooer internet access
The mobile app first stores the enrolment data locally in the device database then the bank employee can upload the enrolments
when internet is available to this server.
This backend uses cloudinary for file storage and Mysql with sequelize to persist data.
When the enrolment data is successfully send from app to server, 
the enrolment data is said to be SYNCED and is now awaiting verification by a back operator who will review the enrolment data and either approve or reject the enrolment.