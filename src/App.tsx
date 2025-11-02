import { useGetHumidity, useGetTemperature } from "./backend/tanstack-query/queriesAndMutations";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ChartAreaInteractive } from "./components/ui/areaChart";

const App = () => {
  const { data: humidity = [] } = useGetHumidity();
  const { data: temperature = [] } = useGetTemperature();

  const now = new Date();
  const today = isoToUTCDateOnly(now);

  const todaysHumidity = humidity.filter((h) => isoToUTCDateOnly(h?.$createdAt) === today);
  const todaysTemperature = temperature.filter((t) => isoToUTCDateOnly(t?.$createdAt) === today);

  const currentHumidity = todaysHumidity[0]?.data ?? 0;
  const currentTemperature = todaysTemperature[0]?.data ?? 0;

  const dewPoint = (tempC: number, hum: number) => {
    if (!tempC || !hum) return 0;
    const a = 17.27;
    const b = 237.7;
    const gamma = (a * tempC) / (b + tempC) + Math.log(hum / 100);
    return ((b * gamma) / (a - gamma)).toFixed(0);
  };

  const humidityValues = todaysHumidity.map((i) => i.data);
  const temperatureValues = todaysTemperature.map((i) => i.data);

  const maxHumidity = humidityValues.length ? Math.max(...humidityValues) : 0;
  const minHumidity = humidityValues.length ? Math.min(...humidityValues) : 0;
  const maxTemperature = temperatureValues.length ? Math.max(...temperatureValues) : 0;
  const minTemperature = temperatureValues.length ? Math.min(...temperatureValues) : 0;

  return (
    <div className="bg-background flex flex-col gap-[70px] justify-start">
      {/* TOP BAR */}
      <div className="py-2.5 px-[50px] w-screen">
        <img src="./logoGreen.svg" alt="Logo" />
      </div>

      {/* DASHBOARD */}
      <div className="h-fit mx-[50px] mb-[50px] gap-5 flex flex-col">
        {/* TOP CARDS */}
        <div className="flex flex-row h-[228px] w-full gap-5">
          {/* HUMIDITY CARD */}
          <div className="card w-full h-full relative flex flex-col justify-center items-center">
            <p className="absolute top-5 left-5 P16_semibold">Vochtigheid</p>
            <p className="m-auto text-[96px] font-medium">{currentHumidity}</p>
            {humidityValues.length > 0 && (
              <div className="flex flex-row gap-2.5 absolute bottom-5 left-5">
                <p className="P20_medium">{maxHumidity}</p>
                <p className="P20_medium text-black/50">{minHumidity}</p>
              </div>
            )}
          </div>

          {/* TEMPERATURE CARD */}
          <div className="card w-full h-full relative flex flex-col justify-center items-center">
            <p className="absolute top-5 left-5 P16_semibold">Temperatuur</p>
            <p className="m-auto text-[96px] font-medium">{currentTemperature}</p>
            {temperatureValues.length > 0 && (
              <div className="flex flex-row gap-2.5 absolute bottom-5 left-5">
                <p className="P20_medium">{maxTemperature}</p>
                <p className="P20_medium text-black/50">{minTemperature}</p>
              </div>
            )}
          </div>

          {/* DEW POINT CARD */}
          <div className="card w-full h-full relative flex flex-col justify-center items-center">
            <p className="absolute top-5 left-5 P16_semibold">Dauw punt</p>
            <p className="m-auto text-[96px] font-medium">
              {dewPoint(currentTemperature, currentHumidity)}
            </p>
          </div>
        </div>

        {/* BOTTOM CARDS */}
        <div className="h-[469px] flex w-full gap-5">
          
          <Tabs defaultValue="account" className="card h-full w-1/3 rounded-[20px] p-5 gap-[30px]">
            <div className="flex flex-row justify-between">
              <p className="P16_semibold">Dagelijkse meting</p>
              <TabsList>
                <TabsTrigger value="account">Vochtigheid</TabsTrigger>
                <TabsTrigger value="password">Temperatuur</TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="account" className="flex-1 overflow-y-auto">
              <DataList data={humidity} />
            </TabsContent>
            <TabsContent value="password" className="flex-1 overflow-y-auto">
              <DataList data={temperature} />
            </TabsContent>
          </Tabs>
          
          {/* GRAPH */}
          <ChartAreaInteractive/>
        </div>
      </div>
    </div>
  );
};


function DataList({ data }: { data: any[] }) {
  if (!data?.length) {
    return <p className="text-center py-4">Geen data</p>;
  }

  const groupedData = groupByDate(data);

  return (
    <div className="flex flex-col gap-[10px]">
      {groupedData.map(({ date, items }) => {
        const stats = computeStats(items);
        return <DataRow key={date} date={date} stats={stats} />;
      })}
    </div>
  );
}

function DataRow({ date, stats }: { date: string; stats: any }) {
  const iconSrc = stats.avg <= 10 ? "./coldIcon.svg" : "./warmIcon.svg";

  return (
    <div className="flex flex-row justify-between items-center py-2 px-2 bg-background">
      <div className="flex items-center w-full">
        <img src={iconSrc} alt="Icon" className="mr-2" />
      </div>

      <div className="flex flex-row gap-2.5 w-full justify-center text-center">
        <p className="P20_medium text-center">{stats.max}</p>
        <p className="P20_medium text-black/50">{stats.min}</p>
      </div>

      <p className="P16_semibold w-full text-right">{formatDateLabel(date)}</p>
    </div>
  );
}

function groupByDate(items: any[]) {
  const map = new Map();

  items.forEach((item) => {
    const dateKey = isoToUTCDateOnly(item.$createdAt);
    if (!map.has(dateKey)) map.set(dateKey, []);
    map.get(dateKey).push(item);
  });

  return Array.from(map.entries())
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([date, list]) => ({
      date,
      items: list.sort((a:any, b:any) => b.$createdAt.localeCompare(a.$createdAt)),
    }));
}

function computeStats(readings: any[]) {
  const values = readings.map((r) => r.data).filter((v) => typeof v === "number");
  if (!values.length) return { max: 0, min: 0, avg: 0, count: 0 };

  const max = Math.max(...values);
  const min = Math.min(...values);
  const avg = Number((values.reduce((a, b) => a + b, 0) / values.length).toFixed(1));
  return { max, min, avg, count: values.length };
}

const isoToUTCDateOnly = (isoOrDate: any) => {
  const d = isoOrDate instanceof Date ? isoOrDate : new Date(isoOrDate);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

function formatDateLabel(dateInput: string | Date): string {
  const d = typeof dateInput === "string" ? new Date(dateInput + "T00:00:00Z") : dateInput;

  // ---- UTC date values ----
  const now = new Date();
  const utcNow = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const utcDate = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());

  const MS_PER_DAY = 1000 * 60 * 60 * 24;
  const daysDiff = Math.floor((utcNow - utcDate) / MS_PER_DAY);

  if (daysDiff === 0) return "Vandaag";
  if (daysDiff === 1) return "Gisteren";
  if (daysDiff > 1 && daysDiff <= 7) {
    return `${daysDiff} ${daysDiff === 1 ? "dag" : "dagen"} geleden`;
  }

  // Older than 7 days → "8 nov"
  const months = [
    "jan", "feb", "mrt", "apr", "mei", "jun",
    "jul", "aug", "sep", "okt", "nov", "dec"
  ];
  const day = d.getUTCDate();
  const month = months[d.getUTCMonth()];
  return `${day} ${month}`;
}

export default App;