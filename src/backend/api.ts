import { Query } from "appwrite";
import { appwriteConfig, databases } from "./config";

export const getHumidity = async () => {
  try {

    const todaysHumidity = await databases.listDocuments(
      appwriteConfig.databaseId,
      appwriteConfig.humidityTable,
      [
        Query.orderDesc('$createdAt'), // Then, order by year in descending order
        Query.limit(5000)
      ]

    );

    return todaysHumidity?.documents;
  } catch (error) {
    console.error('Error fetching challenges:', error);
    throw error;
  }
};

export const getTemperature = async () => {
  try {

    const todaysTemperature = await databases.listDocuments(
      appwriteConfig.databaseId,
      appwriteConfig.temperatureTable,
      [
        Query.orderDesc('$createdAt'), // Then, order by year in descending order
        Query.limit(5000)
      ]
    );

    return todaysTemperature?.documents;
  } catch (error) {
    console.error('Error fetching challenges:', error);
    throw error;
  }
};
