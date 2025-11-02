import {Client, Databases, Account, Storage, Avatars} from 'appwrite';

export const appwriteConfig = {
    projectId: import.meta.env.VITE_APPWRITE_PROJECT_ID,
    url: import.meta.env.VITE_APPWRITE_URL,
    databaseId: import.meta.env.VITE_APPWRITE_DATABASE_ID,
    humidityTable: import.meta.env.VITE_APPWRITE_HUMIDITY_TABLE_ID,
    temperatureTable: import.meta.env.VITE_APPWRITE_TEMPERATURE_TABLE_ID,
}

export const client = new Client();

//set up client
client.setProject(appwriteConfig.projectId);
client.setEndpoint(appwriteConfig.url)

export const account = new Account(client);
export const databases = new Databases(client);
export const storage = new Storage(client);
export const avatars = new Avatars(client);