# ABR Challenge

This project is a React application designed to help determine the best region for the American Board of Radiology's new headquarters based on fish nutritional data. The application provides information on various NOAAFisheries regions, including average calories and fat content of fish, as well as detailed information about specific fish species.

## Features

- **Navigation Bar**: A user-friendly navigation bar that allows easy access to the home page and individual region pages.
- **Home Page**: Displays a list of NOAAFisheries regions along with their average calories and fat content.
- **Region Pages**: Each region page provides detailed information about the region, including a list of fish and their nutritional details.

## Project Structure

```
abr-challenge
├── src
│   ├── components
│   │   ├── Navbar.tsx
│   │   ├── RegionList.tsx
│   │   └── FishDetail.tsx
│   ├── pages
│   │   ├── Home.tsx
│   │   └── Region.tsx
│   ├── data
│   │   └── regions.ts
│   ├── types
│   │   └── index.ts
│   ├── App.tsx
│   └── index.tsx
├── public
│   └── index.html
├── package.json
├── tsconfig.json
└── README.md
```

## Installation

1. Clone the repository:
   ```
   git clone <repository-url>
   ```
2. Navigate to the project directory:
   ```
   cd ABR-Challenge
   ```
3. Install the dependencies:
   ```
   npm install
   ```

## Running the Application

To start the application, run:
```
npm start
```
This will launch the application in your default web browser.

## Contributing

Contributions are welcome! Please feel free to submit a pull request or open an issue for any suggestions or improvements.

## License

This project is licensed under the MIT License.